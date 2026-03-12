import { parseEther, formatEther, formatUnits, parseUnits, Contract, ZeroAddress, Interface } from 'ethers';
import { OikosProvider } from '../core/provider.js';
import { ExchangeHelperABI, IUniswapV3PoolABI, QuoterV2ABI, ERC20ABI } from '../abis/index.js';
import { getProtocolAddresses, DEFAULTS } from '../config.js';
import { ValidationError, OikosErrorCode } from '../errors.js';
import { encodeReferralBytes } from '../utils.js';
import type {
  QuoteParams,
  QuoteResult,
  SwapParams,
  SwapResult,
  SpotPrice,
  TransactionResult,
} from '../types.js';

const Q192 = 1n << 192n;
const PRICE_PRECISION = 10n ** 18n;

export class TradingModule {
  private core: OikosProvider;
  private exchangeHelperAddress: string;
  private wbnbAddress: string;
  private quoterAddress: string;

  constructor(core: OikosProvider) {
    this.core = core;
    const addresses = getProtocolAddresses(core.chainId);
    this.exchangeHelperAddress = addresses.exchangeHelper;
    this.wbnbAddress = addresses.wbnb;
    this.quoterAddress = addresses.uniswapQuoterV2;
  }

  async getQuote(params: QuoteParams): Promise<QuoteResult> {
    if (parseFloat(params.amountIn) <= 0) {
      throw new ValidationError('amountIn must be positive', { field: 'amountIn' });
    }

    // Resolve native token (ZeroAddress) to WBNB for the quoter
    const quoterTokenIn = this.isNativeToken(params.tokenIn) ? this.wbnbAddress : params.tokenIn;
    const quoterTokenOut = this.isNativeToken(params.tokenOut) ? this.wbnbAddress : params.tokenOut;
    const tokenInDecimals = this.isNativeToken(params.tokenIn) ? 18 : await this.core.getTokenDecimals(params.tokenIn);
    const tokenOutDecimals = this.isNativeToken(params.tokenOut) ? 18 : await this.core.getTokenDecimals(params.tokenOut);

    const amountIn = parseUnits(params.amountIn, tokenInDecimals);
    const feeTier = params.feeTier ?? 3000;

    const quoter = this.core.getContract(this.quoterAddress, QuoterV2ABI);

    try {
      const result = await quoter.quoteExactInputSingle.staticCall({
        tokenIn: quoterTokenIn,
        tokenOut: quoterTokenOut,
        amountIn,
        fee: feeTier,
        sqrtPriceLimitX96: 0,
      });

      const amountOut = formatUnits(result.amountOut, tokenOutDecimals);
      const slippage = DEFAULTS.slippage / 100;
      const amountOutMin = (parseFloat(amountOut) * (1 - slippage)).toString();
      const executionPrice = (parseFloat(params.amountIn) / parseFloat(amountOut)).toString();

      return {
        amountOut,
        amountOutMin,
        priceImpact: 0, // Would need reference price to calculate
        executionPrice,
        gasEstimate: result.gasEstimate,
      };
    } catch (error: any) {
      throw new ValidationError(`Quote failed: ${error.reason || error.message}`, {
        field: 'amountIn',
      });
    }
  }

  async getSpotPrice(poolAddress: string): Promise<SpotPrice> {
    const pool = this.core.getContract(poolAddress, IUniswapV3PoolABI);

    const [slot0, token0Addr, token1Addr] = await Promise.all([
      pool.slot0(),
      pool.token0(),
      pool.token1(),
    ]);

    const sqrtPriceX96 = BigInt(slot0[0]);
    const tick = Number(slot0[1]);

    // Get decimals to adjust — use bigint math to avoid precision loss
    const token0 = this.core.getContract(token0Addr, ERC20ABI);
    const token1 = this.core.getContract(token1Addr, ERC20ABI);
    const [d0, d1] = await Promise.all([token0.decimals(), token1.decimals()]);

    const price = sqrtPriceX96ToPriceBigInt(sqrtPriceX96, Number(d0), Number(d1));

    return {
      price: formatEther(price),
      sqrtPriceX96: sqrtPriceX96.toString(),
      tick,
      token0: token0Addr,
      token1: token1Addr,
    };
  }

  async swap(params: SwapParams): Promise<SwapResult> {
    if (parseFloat(params.amountIn) <= 0) {
      throw new ValidationError('amountIn must be positive', { field: 'amountIn' });
    }

    const slippage = params.slippage ?? DEFAULTS.slippage;
    const isNativeBuy = this.isNativeToken(params.tokenIn) && !params.useWeth;
    const isNativeSell = this.isNativeToken(params.tokenOut) && !params.useWeth;
    const isBuy = this.isReserveToken(params.tokenIn);

    // Get spot price for the exchange helper
    const spotPrice = await this.getSpotPrice(params.poolAddress);
    const spotPriceWei = parseEther(spotPrice.price);

    const slippageBps = Math.floor(slippage * 1000);
    const recipient = params.recipient ?? (await this.core.getAddress());
    const referralBytes = encodeReferralBytes(params.referralCode);

    const exchangeHelper = this.core.getContract(
      this.exchangeHelperAddress,
      ExchangeHelperABI,
      true,
    );

    let result: TransactionResult;

    if (isBuy) {
      // Buying token with reserve (BNB/WBNB)
      const amountIn = parseEther(params.amountIn);

      // Get quote for minAmountOut
      let minAmountOut = 0n;
      if (params.minAmountOut) {
        minAmountOut = parseEther(params.minAmountOut);
      } else {
        try {
          const quote = await this.getQuote({
            tokenIn: params.tokenIn,
            tokenOut: params.tokenOut,
            amountIn: params.amountIn,
          });
          const minOut = parseFloat(quote.amountOut) * (1 - slippage / 100);
          minAmountOut = parseEther(minOut.toString());
        } catch {
          // If quote fails, use 0 (no min)
        }
      }

      if (params.useWeth) {
        // buyTokensWETH: needs approval first
        await this.core.ensureAllowance(
          this.wbnbAddress,
          this.exchangeHelperAddress,
          amountIn,
        );
        result = await this.core.executeWrite(exchangeHelper, 'buyTokensWETH', [
          params.vaultAddress,
          params.poolAddress,
          spotPriceWei,
          amountIn,
          minAmountOut,
          recipient,
          false,
          slippageBps,
          referralBytes,
        ]);
      } else {
        // buyTokens: native BNB, payable
        result = await this.core.executeWrite(
          exchangeHelper,
          'buyTokens',
          [
            params.vaultAddress,
            params.poolAddress,
            spotPriceWei,
            minAmountOut,
            recipient,
            false,
            slippageBps,
            referralBytes,
          ],
          { value: amountIn },
        );
      }
    } else {
      // Selling token for reserve (BNB/WBNB)
      const tokenInDecimals = await this.core.getTokenDecimals(params.tokenIn);
      const amountIn = parseUnits(params.amountIn, tokenInDecimals);

      // Approve token spending
      await this.core.ensureAllowance(
        params.tokenIn,
        this.exchangeHelperAddress,
        amountIn,
      );

      let minAmountOut = 0n;
      if (params.minAmountOut) {
        minAmountOut = parseEther(params.minAmountOut);
      } else {
        // Contract requires minAmountOut > 0 for non-limit-order swaps
        try {
          const quote = await this.getQuote({
            tokenIn: params.tokenIn,
            tokenOut: this.wbnbAddress,
            amountIn: params.amountIn,
          });
          const minOut = parseFloat(quote.amountOut) * (1 - slippage / 100);
          minAmountOut = parseEther(minOut.toFixed(18));
        } catch {
          // Fallback: use spot price with slippage to compute minimum
          const expectedOut = (parseFloat(spotPrice.price) * parseFloat(params.amountIn));
          const minOut = expectedOut * (1 - slippage / 100);
          minAmountOut = parseEther(minOut.toFixed(18));
        }
      }

      const method = isNativeSell ? 'sellTokensETH' : 'sellTokens';
      result = await this.core.executeWrite(exchangeHelper, method, [
        params.vaultAddress,
        params.poolAddress,
        spotPriceWei,
        amountIn,
        minAmountOut,
        recipient,
        false,
        slippageBps,
        referralBytes,
      ]);
    }

    const receipt = await result.wait();

    // Parse output amount from ExchangeHelper events
    let amountOut = '0';
    let effectivePrice = '0';
    const iface = new Interface(ExchangeHelperABI as any);
    for (const log of receipt.logs) {
      try {
        const parsed = iface.parseLog({ topics: [...log.topics], data: log.data });
        if (!parsed) continue;
        if (parsed.name === 'BoughtTokensETH' || parsed.name === 'BoughtTokensWETH') {
          const tokenOutDecimals = this.isNativeToken(params.tokenOut) ? 18 : await this.core.getTokenDecimals(params.tokenOut);
          amountOut = formatUnits(parsed.args.amount, tokenOutDecimals);
          break;
        }
        if (parsed.name === 'SoldTokensETH' || parsed.name === 'SoldTokensWETH') {
          amountOut = formatEther(parsed.args.amount);
          break;
        }
      } catch { /* skip unparseable logs */ }
    }

    if (amountOut !== '0' && parseFloat(params.amountIn) > 0) {
      effectivePrice = (parseFloat(params.amountIn) / parseFloat(amountOut)).toString();
    }

    return {
      transactionHash: receipt.hash,
      amountIn: params.amountIn,
      amountOut,
      effectivePrice,
      gasUsed: receipt.gasUsed,
    };
  }

  private isNativeToken(address: string): boolean {
    return address === ZeroAddress || address.toLowerCase() === this.wbnbAddress.toLowerCase();
  }

  private isReserveToken(address: string): boolean {
    return this.isNativeToken(address);
  }
}

/** Convert sqrtPriceX96 to a price with 18 decimal precision using bigint math */
export function sqrtPriceX96ToPriceBigInt(sqrtPriceX96: bigint, d0 = 18, d1 = 18): bigint {
  if (sqrtPriceX96 === 0n) return 0n;
  const d0Exp = 10n ** BigInt(d0);
  const d1Exp = 10n ** BigInt(d1);
  return (sqrtPriceX96 * sqrtPriceX96 * PRICE_PRECISION * d0Exp) / (Q192 * d1Exp);
}
