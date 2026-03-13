export const OikosFactoryABI = [
  {
    "type": "function",
    "name": "deployVault",
    "inputs": [
      {
        "name": "presaleParams",
        "type": "tuple",
        "internalType": "struct PresaleUserParams",
        "components": [
          {
            "name": "softCap",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "deadline",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "name": "vaultDeployParams",
        "type": "tuple",
        "internalType": "struct VaultDeployParams",
        "components": [
          {
            "name": "name",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "symbol",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "decimals",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "initialSupply",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "maxTotalSupply",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "IDOPrice",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "floorPrice",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "token1",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "feeTier",
            "type": "uint24",
            "internalType": "uint24"
          },
          {
            "name": "presale",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "isFreshDeploy",
            "type": "bool",
            "internalType": "bool"
          },
          {
            "name": "useUniswap",
            "type": "bool",
            "internalType": "bool"
          }
        ]
      },
      {
        "name": "existingDeployData",
        "type": "tuple",
        "internalType": "struct ExistingDeployData",
        "components": [
          {
            "name": "token0",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "pool",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "vaultAddress",
            "type": "address",
            "internalType": "address"
          }
        ]
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "payable"
  },
  {
    "type": "function",
    "name": "getDeployers",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address[]",
        "internalType": "address[]"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getPresaleProtocolParams",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "internalType": "struct PresaleProtocolParams",
        "components": [
          {
            "name": "maxSoftCap",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "minContributionRatioBps",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "maxContributionRatioBps",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "presalePercentage",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "minDuration",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "maxDuration",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "referralPercentage",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "teamFee",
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
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getVaultDescription",
    "inputs": [
      {
        "name": "vault",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "internalType": "struct VaultDescription",
        "components": [
          {
            "name": "tokenName",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "tokenSymbol",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "tokenDecimals",
            "type": "uint8",
            "internalType": "uint8"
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
            "name": "deployer",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "vault",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "presaleContract",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "stakingContract",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "deployerContract",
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
    "name": "getVaultFromPool",
    "inputs": [
      {
        "name": "pool",
        "type": "address",
        "internalType": "address"
      }
    ],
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
    "name": "getVaults",
    "inputs": [
      {
        "name": "_deployer",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "address[]",
        "internalType": "address[]"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getVaultsRepository",
    "inputs": [
      {
        "name": "vault",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "internalType": "struct VaultDescription",
        "components": [
          {
            "name": "tokenName",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "tokenSymbol",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "tokenDecimals",
            "type": "uint8",
            "internalType": "uint8"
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
            "name": "deployer",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "vault",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "presaleContract",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "stakingContract",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "deployerContract",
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
    "type": "function",
    "name": "numDeployers",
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
    "name": "numVaults",
    "inputs": [
      {
        "name": "_deployer",
        "type": "address",
        "internalType": "address"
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
    "name": "owner",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  }
] as const;
