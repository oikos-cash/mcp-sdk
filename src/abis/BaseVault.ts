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
    "type": "event",
    "name": "FloorUpdated",
    "inputs": [
      {
        "name": "floorPrice",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      },
      {
        "name": "floorCapacity",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      }
    ],
    "anonymous": false
  }
] as const;
