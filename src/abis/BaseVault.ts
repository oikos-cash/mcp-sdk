export const BaseVaultABI = [
  {
    "type": "function",
    "name": "adaptiveSupply",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "afterPresale",
    "inputs": [],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "exchangeHelper",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "factory",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getCollateralAmount",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getExcessReserveToken1",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getFunctionSelectors",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "bytes4[]",
        "internalType": "bytes4[]"
      }
    ],
    "stateMutability": "pure"
  },
  {
    "type": "function",
    "name": "getPositions",
    "inputs": [],
    "outputs": [
      {
        "name": "positions",
        "type": "tuple[3]",
        "internalType": "struct LiquidityPosition[3]",
        "components": [
          {
            "name": "lowerTick",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "upperTick",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "liquidity",
            "type": "uint128",
            "internalType": "uint128"
          },
          {
            "name": "price",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "tickSpacing",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "liquidityType",
            "type": "uint8",
            "internalType": "enum LiquidityType"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getProtocolAddresses",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "internalType": "struct ProtocolAddresses",
        "components": [
          {
            "name": "pool",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "vault",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "deployer",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "modelHelper",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "presaleContract",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "adaptiveSupplyController",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "exchangeHelper",
            "type": "address",
            "internalType": "address"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getProtocolParameters",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "internalType": "struct ProtocolParameters",
        "components": [
          {
            "name": "floorPercentage",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "anchorPercentage",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "idoPriceMultiplier",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "floorBips",
            "type": "uint16[2]",
            "internalType": "uint16[2]"
          },
          {
            "name": "shiftRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "slideRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "discoveryBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "shiftAnchorUpperBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "slideAnchorUpperBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "lowBalanceThresholdFactor",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "highBalanceThresholdFactor",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "inflationFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "loanFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "maxLoanUtilization",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "deployFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "presalePremium",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "selfRepayLtvTreshold",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "halfStep",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "skimRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "decimals",
            "type": "tuple",
            "internalType": "struct Decimals",
            "components": [
              {
                "name": "minDecimals",
                "type": "uint8",
                "internalType": "uint8"
              },
              {
                "name": "maxDecimals",
                "type": "uint8",
                "internalType": "uint8"
              }
            ]
          },
          {
            "name": "basePriceDecimals",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "reservedBalanceThreshold",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "twapPeriod",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "maxTwapDeviation",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getStakingContract",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getUnderlyingBalances",
    "inputs": [
      {
        "name": "liquidityType",
        "type": "uint8",
        "internalType": "enum LiquidityType"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "int24",
        "internalType": "int24"
      },
      {
        "name": "",
        "type": "int24",
        "internalType": "int24"
      },
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getVaultInfo",
    "inputs": [],
    "outputs": [
      {
        "name": "vaultInfo",
        "type": "tuple",
        "internalType": "struct VaultInfo",
        "components": [
          {
            "name": "liquidityRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "circulatingSupply",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "spotPriceX96",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "anchorCapacity",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "floorCapacity",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "token0",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "token1",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "newFloor",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "totalInterest",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "initialized",
            "type": "bool",
            "internalType": "bool"
          },
          {
            "name": "stakingContract",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "sToken",
            "type": "address",
            "internalType": "address"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "initialize",
    "inputs": [
      {
        "name": "_factory",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "_owner",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "_deployer",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "_pool",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "_presaleContract",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "_existingVault",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "_params",
        "type": "tuple",
        "internalType": "struct ProtocolParameters",
        "components": [
          {
            "name": "floorPercentage",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "anchorPercentage",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "idoPriceMultiplier",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "floorBips",
            "type": "uint16[2]",
            "internalType": "uint16[2]"
          },
          {
            "name": "shiftRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "slideRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "discoveryBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "shiftAnchorUpperBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "slideAnchorUpperBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "lowBalanceThresholdFactor",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "highBalanceThresholdFactor",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "inflationFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "loanFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "maxLoanUtilization",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "deployFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "presalePremium",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "selfRepayLtvTreshold",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "halfStep",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "skimRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "decimals",
            "type": "tuple",
            "internalType": "struct Decimals",
            "components": [
              {
                "name": "minDecimals",
                "type": "uint8",
                "internalType": "uint8"
              },
              {
                "name": "maxDecimals",
                "type": "uint8",
                "internalType": "uint8"
              }
            ]
          },
          {
            "name": "basePriceDecimals",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "reservedBalanceThreshold",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "twapPeriod",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "maxTwapDeviation",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "initializeLiquidity",
    "inputs": [
      {
        "name": "positions",
        "type": "tuple[3]",
        "internalType": "struct LiquidityPosition[3]",
        "components": [
          {
            "name": "lowerTick",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "upperTick",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "liquidity",
            "type": "uint128",
            "internalType": "uint128"
          },
          {
            "name": "price",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "tickSpacing",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "liquidityType",
            "type": "uint8",
            "internalType": "enum LiquidityType"
          }
        ]
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "modelHelper",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "pancakeV3MintCallback",
    "inputs": [
      {
        "name": "amount0Owed",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "amount1Owed",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "data",
        "type": "bytes",
        "internalType": "bytes"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "postInit",
    "inputs": [
      {
        "name": "params",
        "type": "tuple",
        "internalType": "struct PostInitParams",
        "components": [
          {
            "name": "stakingContract",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "tokenRepo",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "sToken",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "vToken",
            "type": "address",
            "internalType": "address"
          }
        ]
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "uniswapV3MintCallback",
    "inputs": [
      {
        "name": "amount0Owed",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "amount1Owed",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "data",
        "type": "bytes",
        "internalType": "bytes"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "error",
    "name": "AlreadyInitialized",
    "inputs": []
  },
  {
    "type": "error",
    "name": "CallbackCaller",
    "inputs": []
  },
  {
    "type": "error",
    "name": "InvalidPosition",
    "inputs": []
  },
  {
    "type": "error",
    "name": "OnlyFactory",
    "inputs": []
  },
  {
    "type": "error",
    "name": "OnlyInternalCalls",
    "inputs": []
  },
  {
    "type": "error",
    "name": "ResolverNotSet",
    "inputs": []
  },
  {
    "type": "error",
    "name": "SafeERC20FailedOperation",
    "inputs": [
      {
        "name": "token",
        "type": "address",
        "internalType": "address"
      }
    ]
  },
  {
    "type": "function",
    "name": "dividendDistributor",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getVOKSContract",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "mintAndDistributeRewards",
    "inputs": [
      {
        "name": "caller",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "addresses",
        "type": "tuple",
        "internalType": "struct ProtocolAddresses",
        "components": [
          {
            "name": "pool",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "vault",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "deployer",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "modelHelper",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "presaleContract",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "adaptiveSupplyController",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "exchangeHelper",
            "type": "address",
            "internalType": "address"
          }
        ]
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "rewardsCalculator",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "setStakingContract",
    "inputs": [
      {
        "name": "_stakingContract",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setvOKSContract",
    "inputs": [
      {
        "name": "_vOKSContract",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "stakingEnabled",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "bool",
        "internalType": "bool"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "error",
    "name": "InvalidTicksFloor",
    "inputs": []
  },
  {
    "type": "error",
    "name": "StakingContractNotSet",
    "inputs": []
  },
  {
    "type": "error",
    "name": "Unauthorized",
    "inputs": []
  },
  {
    "type": "function",
    "name": "addCollateral",
    "inputs": [
      {
        "name": "who",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "amount",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "borrowFromFloor",
    "inputs": [
      {
        "name": "who",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "borrowAmount",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "duration",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "calculateLoanFees",
    "inputs": [
      {
        "name": "borrowAmount",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "duration",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getActiveLoan",
    "inputs": [
      {
        "name": "who",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "borrowAmount",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "collateralAmount",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "fees",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "expiry",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "duration",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "loanCount",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "loanLTV",
    "inputs": [
      {
        "name": "who",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "ltv1e18",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "paybackLoan",
    "inputs": [
      {
        "name": "who",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "repayAmount",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "isSelfRepaying",
        "type": "bool",
        "internalType": "bool"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "rollLoan",
    "inputs": [
      {
        "name": "who",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "newDuration",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [
      {
        "name": "newBorrowAmount",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "selfRepayLtvTreshold",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "error",
    "name": "ActiveLoan",
    "inputs": []
  },
  {
    "type": "error",
    "name": "CantRollLoan",
    "inputs": []
  },
  {
    "type": "error",
    "name": "InsufficientCollateral",
    "inputs": []
  },
  {
    "type": "error",
    "name": "InsufficientFloorBalance",
    "inputs": []
  },
  {
    "type": "error",
    "name": "InsufficientLoanAmount",
    "inputs": []
  },
  {
    "type": "error",
    "name": "InvalidDuration",
    "inputs": []
  },
  {
    "type": "error",
    "name": "InvalidParams",
    "inputs": []
  },
  {
    "type": "error",
    "name": "InvalidRepayAmount",
    "inputs": []
  },
  {
    "type": "error",
    "name": "LoanExpired",
    "inputs": []
  },
  {
    "type": "error",
    "name": "NoActiveLoan",
    "inputs": []
  },
  {
    "type": "error",
    "name": "NoLiquidity",
    "inputs": []
  },
  {
    "type": "error",
    "name": "NotPermitted",
    "inputs": []
  },
  {
    "type": "function",
    "name": "vaultDefaultLoans",
    "inputs": [],
    "outputs": [
      {
        "name": "totalBurned",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "loansDefaulted",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "vaultDefaultLoansRange",
    "inputs": [
      {
        "name": "start",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "limit",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [
      {
        "name": "totalBurned",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "loansDefaulted",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "nextIndex",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "burnTokens",
    "inputs": [
      {
        "name": "to",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "amount",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "consumeReferral",
    "inputs": [
      {
        "name": "code",
        "type": "bytes8",
        "internalType": "bytes8"
      },
      {
        "name": "amount",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "fixInbalance",
    "inputs": [
      {
        "name": "pool",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "sqrtPriceX96",
        "type": "uint160",
        "internalType": "uint160"
      },
      {
        "name": "amount",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "getAccumulatedFees",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getLastShiftTime",
    "inputs": [],
    "outputs": [
      {
        "name": "isFreshDeploy",
        "type": "bool",
        "internalType": "bool"
      },
      {
        "name": "lastShiftTime",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getReferralEntity",
    "inputs": [
      {
        "name": "who",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "internalType": "struct ReferralEntity",
        "components": [
          {
            "name": "code",
            "type": "bytes8",
            "internalType": "bytes8"
          },
          {
            "name": "totalReferred",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getShiftCooldown",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getTimeSinceLastMint",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getTotalCreatorEarnings",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getTotalTeamEarnings",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getTwapDeviationTicks",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getTwapPeriod",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint32",
        "internalType": "uint32"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getVaultData",
    "inputs": [
      {
        "name": "addresses",
        "type": "tuple",
        "internalType": "struct ProtocolAddresses",
        "components": [
          {
            "name": "pool",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "vault",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "deployer",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "modelHelper",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "presaleContract",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "adaptiveSupplyController",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "exchangeHelper",
            "type": "address",
            "internalType": "address"
          }
        ]
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "mintTokens",
    "inputs": [
      {
        "name": "to",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "amount",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "bool",
        "internalType": "bool"
      }
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "pancakeV3SwapCallback",
    "inputs": [
      {
        "name": "amount0Delta",
        "type": "int256",
        "internalType": "int256"
      },
      {
        "name": "amount1Delta",
        "type": "int256",
        "internalType": "int256"
      },
      {
        "name": "data",
        "type": "bytes",
        "internalType": "bytes"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "pool",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "contract IUniswapV3Pool"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "recoverERC20",
    "inputs": [
      {
        "name": "token",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "to",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "selfRepayLoans",
    "inputs": [
      {
        "name": "amountToPull",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "start",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "limit",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setAdvancedConf",
    "inputs": [
      {
        "name": "flag",
        "type": "bool",
        "internalType": "bool"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setFees",
    "inputs": [
      {
        "name": "_feesAccumulatedToken0",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "_feesAccumulatedToken1",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setLiquidity",
    "inputs": [
      {
        "name": "positions",
        "type": "tuple[3]",
        "internalType": "struct LiquidityPosition[3]",
        "components": [
          {
            "name": "lowerTick",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "upperTick",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "liquidity",
            "type": "uint128",
            "internalType": "uint128"
          },
          {
            "name": "price",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "tickSpacing",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "liquidityType",
            "type": "uint8",
            "internalType": "enum LiquidityType"
          }
        ]
      },
      {
        "name": "amount1Floor",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "amount1Anchor",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setManager",
    "inputs": [
      {
        "name": "manager",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setModelHelper",
    "inputs": [
      {
        "name": "modelHelper",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setProtocolParameters",
    "inputs": [
      {
        "name": "protocolParameters",
        "type": "tuple",
        "internalType": "struct ProtocolParameters",
        "components": [
          {
            "name": "floorPercentage",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "anchorPercentage",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "idoPriceMultiplier",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "floorBips",
            "type": "uint16[2]",
            "internalType": "uint16[2]"
          },
          {
            "name": "shiftRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "slideRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "discoveryBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "shiftAnchorUpperBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "slideAnchorUpperBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "lowBalanceThresholdFactor",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "highBalanceThresholdFactor",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "inflationFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "loanFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "maxLoanUtilization",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "deployFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "presalePremium",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "selfRepayLtvTreshold",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "halfStep",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "skimRatio",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "decimals",
            "type": "tuple",
            "internalType": "struct Decimals",
            "components": [
              {
                "name": "minDecimals",
                "type": "uint8",
                "internalType": "uint8"
              },
              {
                "name": "maxDecimals",
                "type": "uint8",
                "internalType": "uint8"
              }
            ]
          },
          {
            "name": "basePriceDecimals",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "reservedBalanceThreshold",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "twapPeriod",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "maxTwapDeviation",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setProtocolParametersCreator",
    "inputs": [
      {
        "name": "cp",
        "type": "tuple",
        "internalType": "struct CreatorFacingParameters",
        "components": [
          {
            "name": "discoveryBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "shiftAnchorUpperBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "slideAnchorUpperBips",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "lowBalanceThresholdFactor",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "highBalanceThresholdFactor",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "inflationFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "loanFee",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "selfRepayLtvTreshold",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "halfStep",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "shiftRatio",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setReferralEntity",
    "inputs": [
      {
        "name": "code",
        "type": "bytes8",
        "internalType": "bytes8"
      },
      {
        "name": "amount",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setShiftCooldown",
    "inputs": [
      {
        "name": "cooldown",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setTwapDeviationTicks",
    "inputs": [
      {
        "name": "maxTicks",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setTwapPeriod",
    "inputs": [
      {
        "name": "period",
        "type": "uint32",
        "internalType": "uint32"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "teamMultiSig",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "uniswapV3SwapCallback",
    "inputs": [
      {
        "name": "amount0Delta",
        "type": "int256",
        "internalType": "int256"
      },
      {
        "name": "amount1Delta",
        "type": "int256",
        "internalType": "int256"
      },
      {
        "name": "data",
        "type": "bytes",
        "internalType": "bytes"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "updatePositions",
    "inputs": [
      {
        "name": "positions",
        "type": "tuple[3]",
        "internalType": "struct LiquidityPosition[3]",
        "components": [
          {
            "name": "lowerTick",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "upperTick",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "liquidity",
            "type": "uint128",
            "internalType": "uint128"
          },
          {
            "name": "price",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "tickSpacing",
            "type": "int24",
            "internalType": "int24"
          },
          {
            "name": "liquidityType",
            "type": "uint8",
            "internalType": "enum LiquidityType"
          }
        ]
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "updateShiftTime",
    "inputs": [],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "vToken",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "event",
    "name": "LoanRepaidOnBehalf",
    "inputs": [
      {
        "name": "who",
        "type": "address",
        "indexed": true,
        "internalType": "address"
      },
      {
        "name": "amount",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      },
      {
        "name": "collateralReleased",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      }
    ],
    "anonymous": false
  },
  {
    "type": "error",
    "name": "InsufficientBalance",
    "inputs": []
  },
  {
    "type": "error",
    "name": "NotAuthorized",
    "inputs": []
  },
  {
    "type": "error",
    "name": "NotInitialized",
    "inputs": []
  },
  {
    "type": "function",
    "name": "checkOracleReadiness",
    "inputs": [
      {
        "name": "pool",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "requiredPeriod",
        "type": "uint32",
        "internalType": "uint32"
      }
    ],
    "outputs": [
      {
        "name": "ready",
        "type": "bool",
        "internalType": "bool"
      },
      {
        "name": "observationCardinality",
        "type": "uint16",
        "internalType": "uint16"
      },
      {
        "name": "observationCardinalityNext",
        "type": "uint16",
        "internalType": "uint16"
      },
      {
        "name": "canQueryTwap",
        "type": "bool",
        "internalType": "bool"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "configureAllProtection",
    "inputs": [
      {
        "name": "twapPeriod",
        "type": "uint32",
        "internalType": "uint32"
      },
      {
        "name": "maxTwapDeviation",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "minShiftInterval",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "enableAccessControl",
        "type": "bool",
        "internalType": "bool"
      },
      {
        "name": "allowedCallers",
        "type": "address[]",
        "internalType": "address[]"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "getMaxShiftPriceDeviation",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getMevProtectionStatus",
    "inputs": [],
    "outputs": [
      {
        "name": "twapEnabled",
        "type": "bool",
        "internalType": "bool"
      },
      {
        "name": "rateLimitEnabled",
        "type": "bool",
        "internalType": "bool"
      },
      {
        "name": "accessControlEnabled",
        "type": "bool",
        "internalType": "bool"
      },
      {
        "name": "twapPeriod",
        "type": "uint32",
        "internalType": "uint32"
      },
      {
        "name": "maxTwapDeviation",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "minShiftInterval",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getRateLimitConfig",
    "inputs": [],
    "outputs": [
      {
        "name": "minShiftInterval",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "lastShiftTimestamp",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getShiftAccessControl",
    "inputs": [
      {
        "name": "caller",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "accessControlEnabled",
        "type": "bool",
        "internalType": "bool"
      },
      {
        "name": "callerAllowed",
        "type": "bool",
        "internalType": "bool"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getTwapConfig",
    "inputs": [],
    "outputs": [
      {
        "name": "twapPeriod",
        "type": "uint32",
        "internalType": "uint32"
      },
      {
        "name": "maxTwapDeviation",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "setMaxShiftPriceDeviation",
    "inputs": [
      {
        "name": "maxDeviation",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setMinShiftInterval",
    "inputs": [
      {
        "name": "minShiftInterval",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setShiftAccessControlEnabled",
    "inputs": [
      {
        "name": "enabled",
        "type": "bool",
        "internalType": "bool"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setShiftCaller",
    "inputs": [
      {
        "name": "caller",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "allowed",
        "type": "bool",
        "internalType": "bool"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setShiftCallersBatch",
    "inputs": [
      {
        "name": "callers",
        "type": "address[]",
        "internalType": "address[]"
      },
      {
        "name": "allowed",
        "type": "bool[]",
        "internalType": "bool[]"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setTwapConfig",
    "inputs": [
      {
        "name": "twapPeriod",
        "type": "uint32",
        "internalType": "uint32"
      },
      {
        "name": "maxTwapDeviation",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "event",
    "name": "RateLimitUpdated",
    "inputs": [
      {
        "name": "minShiftInterval",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      }
    ],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "ShiftAccessControlUpdated",
    "inputs": [
      {
        "name": "enabled",
        "type": "bool",
        "indexed": false,
        "internalType": "bool"
      }
    ],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "ShiftCallerUpdated",
    "inputs": [
      {
        "name": "caller",
        "type": "address",
        "indexed": false,
        "internalType": "address"
      },
      {
        "name": "allowed",
        "type": "bool",
        "indexed": false,
        "internalType": "bool"
      }
    ],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "TwapConfigUpdated",
    "inputs": [
      {
        "name": "twapPeriod",
        "type": "uint32",
        "indexed": false,
        "internalType": "uint32"
      },
      {
        "name": "maxTwapDeviation",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      }
    ],
    "anonymous": false
  },
  {
    "type": "error",
    "name": "ZeroAddress",
    "inputs": []
  }
] as const;
