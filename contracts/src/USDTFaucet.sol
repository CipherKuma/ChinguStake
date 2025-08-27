// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title USDT Token with Faucet for Testing
 * @dev Implementation of the USDT Token with free minting for testing
 */
contract USDTFaucet is ERC20, ERC20Burnable, Ownable {
    uint8 private constant _decimals = 6; // USDT uses 6 decimals
    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10**6; // 1 billion USDT max supply
    uint256 public constant FAUCET_AMOUNT = 100 * 10**6; // 100 USDT per mint
    uint256 public constant FAUCET_COOLDOWN = 1 hours; // Cooldown between mints
    
    mapping(address => bool) public minters;
    mapping(address => uint256) public lastMintTime;
    
    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);
    event FaucetUsed(address indexed user, uint256 amount);
    
    modifier onlyMinter() {
        require(minters[msg.sender] || owner() == msg.sender, "Not authorized to mint");
        _;
    }
    
    constructor(address initialOwner) ERC20("Tether USD", "USDT") Ownable(initialOwner) {
        // Mint initial supply to owner for distribution
        _mint(initialOwner, 100_000_000 * 10**6); // 100 million initial supply
    }
    
    function decimals() public pure override returns (uint8) {
        return _decimals;
    }
    
    /**
     * @dev Public faucet function - allows anyone to mint 100 USDT for testing
     * Has a cooldown period to prevent spam
     */
    function mintFromFaucet() external {
        require(
            block.timestamp >= lastMintTime[msg.sender] + FAUCET_COOLDOWN,
            "Please wait before minting again"
        );
        require(totalSupply() + FAUCET_AMOUNT <= MAX_SUPPLY, "Exceeds max supply");
        
        lastMintTime[msg.sender] = block.timestamp;
        _mint(msg.sender, FAUCET_AMOUNT);
        
        emit FaucetUsed(msg.sender, FAUCET_AMOUNT);
    }
    
    /**
     * @dev Check if user can mint from faucet
     */
    function canMintFromFaucet(address user) external view returns (bool) {
        return block.timestamp >= lastMintTime[user] + FAUCET_COOLDOWN;
    }
    
    /**
     * @dev Get time until next mint is available
     */
    function timeUntilNextMint(address user) external view returns (uint256) {
        if (block.timestamp >= lastMintTime[user] + FAUCET_COOLDOWN) {
            return 0;
        }
        return (lastMintTime[user] + FAUCET_COOLDOWN) - block.timestamp;
    }
    
    /**
     * @dev Admin mint function
     */
    function mint(address to, uint256 amount) public onlyMinter {
        require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds max supply");
        _mint(to, amount);
    }
    
    function addMinter(address minter) external onlyOwner {
        require(minter != address(0), "Invalid minter address");
        minters[minter] = true;
        emit MinterAdded(minter);
    }
    
    function removeMinter(address minter) external onlyOwner {
        minters[minter] = false;
        emit MinterRemoved(minter);
    }
    
    function isMinter(address account) external view returns (bool) {
        return minters[account] || owner() == account;
    }
}