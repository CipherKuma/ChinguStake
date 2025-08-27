// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title StakingContract
 * @dev Staking contract for USDT tokens with circle-based staking
 */
contract StakingContract is ReentrancyGuard, Pausable, Ownable {
    IERC20 public usdtToken;
    
    struct StakeInfo {
        uint256 amount;
        uint256 timestamp;
        uint256 lastRewardClaim;
    }
    
    struct CircleStake {
        uint256 amount;
        uint256 timestamp;
    }
    
    mapping(address => mapping(uint256 => CircleStake)) public userCircleStakes;
    mapping(uint256 => uint256) public circleTotalStaked;
    mapping(address => uint256) public userTotalStaked;
    mapping(address => uint256) public userRewards;
    mapping(address => uint256) public lastRewardCalculation;
    
    uint256 public constant REWARD_RATE = 500; // 5% APY (500 basis points)
    uint256 public constant REWARD_PRECISION = 10000;
    uint256 public constant SECONDS_IN_YEAR = 365 days;
    
    uint256 public totalStaked;
    uint256 public rewardPool;
    
    event Staked(address indexed user, uint256 indexed circleId, uint256 amount);
    event Unstaked(address indexed user, uint256 indexed circleId, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 amount);
    event RewardPoolFunded(uint256 amount);
    
    constructor(address _usdtToken, address initialOwner) Ownable(initialOwner) {
        require(_usdtToken != address(0), "Invalid USDT address");
        usdtToken = IERC20(_usdtToken);
    }
    
    /**
     * @dev Stake USDT tokens in a specific circle
     * @param circleId The ID of the circle to stake in
     * @param amount The amount of USDT to stake (in 6 decimals)
     */
    function stake(uint256 circleId, uint256 amount) external nonReentrant whenNotPaused {
        require(amount > 0, "Amount must be greater than 0");
        require(usdtToken.balanceOf(msg.sender) >= amount, "Insufficient USDT balance");
        
        // Calculate pending rewards before staking
        _calculateRewards(msg.sender);
        
        // Transfer USDT from user to contract
        require(usdtToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        
        // Update stake information
        userCircleStakes[msg.sender][circleId].amount += amount;
        userCircleStakes[msg.sender][circleId].timestamp = block.timestamp;
        
        circleTotalStaked[circleId] += amount;
        userTotalStaked[msg.sender] += amount;
        totalStaked += amount;
        
        emit Staked(msg.sender, circleId, amount);
    }
    
    /**
     * @dev Unstake USDT tokens from a specific circle
     * @param circleId The ID of the circle to unstake from
     * @param amount The amount of USDT to unstake
     */
    function unstake(uint256 circleId, uint256 amount) external nonReentrant whenNotPaused {
        require(amount > 0, "Amount must be greater than 0");
        require(userCircleStakes[msg.sender][circleId].amount >= amount, "Insufficient staked amount");
        
        // Calculate pending rewards before unstaking
        _calculateRewards(msg.sender);
        
        // Update stake information
        userCircleStakes[msg.sender][circleId].amount -= amount;
        circleTotalStaked[circleId] -= amount;
        userTotalStaked[msg.sender] -= amount;
        totalStaked -= amount;
        
        // Transfer USDT back to user
        require(usdtToken.transfer(msg.sender, amount), "Transfer failed");
        
        emit Unstaked(msg.sender, circleId, amount);
    }
    
    /**
     * @dev Calculate rewards for a user
     */
    function _calculateRewards(address user) private {
        if (userTotalStaked[user] == 0) {
            lastRewardCalculation[user] = block.timestamp;
            return;
        }
        
        uint256 timeSinceLastCalculation = block.timestamp - lastRewardCalculation[user];
        if (timeSinceLastCalculation == 0) return;
        
        uint256 reward = (userTotalStaked[user] * REWARD_RATE * timeSinceLastCalculation) 
                        / (REWARD_PRECISION * SECONDS_IN_YEAR);
        
        userRewards[user] += reward;
        lastRewardCalculation[user] = block.timestamp;
    }
    
    /**
     * @dev Claim accumulated rewards
     */
    function claimRewards() external nonReentrant whenNotPaused {
        _calculateRewards(msg.sender);
        
        uint256 rewards = userRewards[msg.sender];
        require(rewards > 0, "No rewards to claim");
        require(rewardPool >= rewards, "Insufficient reward pool");
        
        userRewards[msg.sender] = 0;
        rewardPool -= rewards;
        
        require(usdtToken.transfer(msg.sender, rewards), "Transfer failed");
        
        emit RewardsClaimed(msg.sender, rewards);
    }
    
    /**
     * @dev Get pending rewards for a user
     */
    function getPendingRewards(address user) external view returns (uint256) {
        if (userTotalStaked[user] == 0) return userRewards[user];
        
        uint256 timeSinceLastCalculation = block.timestamp - lastRewardCalculation[user];
        uint256 pendingReward = (userTotalStaked[user] * REWARD_RATE * timeSinceLastCalculation) 
                                / (REWARD_PRECISION * SECONDS_IN_YEAR);
        
        return userRewards[user] + pendingReward;
    }
    
    /**
     * @dev Get user's stake in a specific circle
     */
    function getUserStakeInCircle(address user, uint256 circleId) external view returns (uint256) {
        return userCircleStakes[user][circleId].amount;
    }
    
    /**
     * @dev Get total staked amount for a user
     */
    function getStakedAmount(address user) external view returns (uint256) {
        return userTotalStaked[user];
    }
    
    /**
     * @dev Fund the reward pool
     */
    function fundRewardPool(uint256 amount) external onlyOwner {
        require(amount > 0, "Amount must be greater than 0");
        require(usdtToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        
        rewardPool += amount;
        emit RewardPoolFunded(amount);
    }
    
    /**
     * @dev Pause the contract (emergency)
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @dev Unpause the contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /**
     * @dev Emergency withdraw (only owner, when paused)
     */
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner whenPaused {
        if (token == address(0)) {
            payable(owner()).transfer(amount);
        } else {
            IERC20(token).transfer(owner(), amount);
        }
    }
}