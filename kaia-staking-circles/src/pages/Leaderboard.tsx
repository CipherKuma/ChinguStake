import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguageDetection } from "@hooks/useLanguageDetection";
import { formatNumber } from "@utils/culturalFormatter";

type LeaderboardType = "amount" | "hours" | "contacts";

interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatar?: string;
  value: number;
  change: "up" | "down" | "same";
  isContact?: boolean;
}

const mockLeaderboardData: Record<LeaderboardType, LeaderboardEntry[]> = {
  amount: [
    {
      rank: 1,
      userId: "1",
      displayName: "Whale.eth",
      avatar: "🐋",
      value: 50000,
      change: "same",
    },
    {
      rank: 2,
      userId: "2",
      displayName: "DeFi King",
      avatar: "👑",
      value: 35000,
      change: "up",
    },
    {
      rank: 3,
      userId: "3",
      displayName: "Moon Boy",
      avatar: "🚀",
      value: 28000,
      change: "down",
    },
    {
      rank: 4,
      userId: "4",
      displayName: "Diamond Hands",
      avatar: "💎",
      value: 24000,
      change: "up",
    },
    {
      rank: 5,
      userId: "5",
      displayName: "Staking Pro",
      avatar: "⭐",
      value: 20000,
      change: "same",
    },
    {
      rank: 6,
      userId: "6",
      displayName: "HODL Forever",
      avatar: "🔒",
      value: 18500,
      change: "up",
    },
    {
      rank: 7,
      userId: "7",
      displayName: "Crypto Ninja",
      avatar: "🥷",
      value: 15000,
      change: "down",
    },
    {
      rank: 8,
      userId: "8",
      displayName: "You",
      avatar: "😊",
      value: 12500,
      change: "up",
    },
  ],
  hours: [
    {
      rank: 1,
      userId: "3",
      displayName: "Moon Boy",
      avatar: "🚀",
      value: 2160000,
      change: "up",
    }, // 2.16M KAIA-hours
    {
      rank: 2,
      userId: "1",
      displayName: "Whale.eth",
      avatar: "🐋",
      value: 1800000,
      change: "same",
    },
    {
      rank: 3,
      userId: "5",
      displayName: "Staking Pro",
      avatar: "⭐",
      value: 1440000,
      change: "up",
    },
    {
      rank: 4,
      userId: "2",
      displayName: "DeFi King",
      avatar: "👑",
      value: 1260000,
      change: "down",
    },
    {
      rank: 5,
      userId: "6",
      displayName: "HODL Forever",
      avatar: "🔒",
      value: 999000,
      change: "up",
    },
    {
      rank: 6,
      userId: "4",
      displayName: "Diamond Hands",
      avatar: "💎",
      value: 864000,
      change: "same",
    },
    {
      rank: 7,
      userId: "8",
      displayName: "You",
      avatar: "😊",
      value: 675000,
      change: "up",
    },
    {
      rank: 8,
      userId: "7",
      displayName: "Crypto Ninja",
      avatar: "🥷",
      value: 540000,
      change: "down",
    },
  ],
  contacts: [
    {
      rank: 1,
      userId: "c1",
      displayName: "Alice Kim",
      avatar: "👩",
      value: 15000,
      change: "up",
      isContact: true,
    },
    {
      rank: 2,
      userId: "c2",
      displayName: "Bob Park",
      avatar: "👨",
      value: 12000,
      change: "same",
      isContact: true,
    },
    {
      rank: 3,
      userId: "8",
      displayName: "You",
      avatar: "😊",
      value: 10500,
      change: "up",
      isContact: false,
    },
    {
      rank: 4,
      userId: "c3",
      displayName: "David Tanaka",
      avatar: "👨‍💻",
      value: 8000,
      change: "down",
      isContact: true,
    },
    {
      rank: 5,
      userId: "c4",
      displayName: "Emma Sato",
      avatar: "👩‍🎨",
      value: 5500,
      change: "up",
      isContact: true,
    },
  ],
};

export const Leaderboard: React.FC = () => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  const [activeTab, setActiveTab] = useState<LeaderboardType>("amount");

  const formatValue = (value: number, type: LeaderboardType) => {
    if (type === "hours") {
      // Format as KAIA-hours (e.g., 2.16M)
      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(2)}M`;
      } else if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      }
      return value.toString();
    }
    return formatNumber(value, currentLanguage);
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return "🥇";
      case 2:
        return "🥈";
      case 3:
        return "🥉";
      default:
        return `#${rank}`;
    }
  };

  const getChangeIcon = (change: "up" | "down" | "same") => {
    switch (change) {
      case "up":
        return <span className="text-green-500">↑</span>;
      case "down":
        return <span className="text-red-500">↓</span>;
      default:
        return <span className="text-gray-400">–</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Section */}
      <div className="bg-gradient-to-br from-kaia-primary to-kaia-secondary text-white p-6">
        <h1 className="text-2xl font-bold mb-2">
          {t("leaderboard.title", "Leaderboard")}
        </h1>
        <p className="text-white/80">
          {t(
            "leaderboard.subtitle",
            "Top stakers in the ChinguStake community"
          )}
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white dark:bg-gray-800 shadow-sm sticky top-16 z-20">
        <div className="flex">
          {[
            {
              key: "amount",
              label: t("leaderboard.byAmount", "$KAIA Staked"),
              icon: "💰",
            },
            {
              key: "hours",
              label: t("leaderboard.byHours", "$KAIA Hours"),
              icon: "⏰",
            },
            {
              key: "contacts",
              label: t("leaderboard.contacts", "My Contacts"),
              icon: "👥",
            },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as LeaderboardType)}
              className={`flex-1 px-4 py-4 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.key
                  ? "text-kaia-primary border-kaia-primary bg-kaia-primary/5"
                  : "text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard Content */}
      <div className="p-4">
        {/* Info Card */}
        <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            {activeTab === "amount" &&
              t(
                "leaderboard.amountInfo",
                "Rankings based on total $KAIA staked across all circles"
              )}
            {activeTab === "hours" &&
              t(
                "leaderboard.hoursInfo",
                "KAIA-Hours = Amount staked × Hours locked. Rewards long-term stakers!"
              )}
            {activeTab === "contacts" &&
              t(
                "leaderboard.contactsInfo",
                "See how you rank among your LINE contacts"
              )}
          </p>
        </div>

        {/* Leaderboard List */}
        <div className="space-y-2">
          {mockLeaderboardData[activeTab].map((entry, index) => (
            <div
              key={entry.userId}
              className={`flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm transition-all hover:shadow-md ${
                entry.displayName === "You"
                  ? "ring-2 ring-kaia-primary ring-opacity-50"
                  : ""
              }`}
              style={{
                animationDelay: `${index * 50}ms`,
              }}
            >
              <div className="flex items-center gap-4">
                {/* Rank */}
                <div className="text-2xl font-bold min-w-[3rem] text-center">
                  {getRankBadge(entry.rank)}
                </div>

                {/* User Info */}
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{entry.avatar}</span>
                  <div>
                    <p
                      className={`font-medium ${
                        entry.displayName === "You"
                          ? "text-kaia-primary"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {entry.displayName}
                      {entry.isContact && (
                        <span className="ml-2 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
                          Contact
                        </span>
                      )}
                    </p>
                    {activeTab === "hours" && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t(
                          "leaderboard.stakingTime",
                          "Staking for {{days}} days",
                          { days: Math.floor(Math.random() * 365) }
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Value and Change */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="font-bold text-gray-900 dark:text-white">
                    {formatValue(entry.value, activeTab)}
                    {activeTab === "hours" ? " KAIA·h" : " KAIA"}
                  </p>
                  {activeTab === "contacts" && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {entry.rank > 3
                        ? `${3 - entry.rank} from podium`
                        : "On podium!"}
                    </p>
                  )}
                </div>
                <div className="text-xl">{getChangeIcon(entry.change)}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More Button */}
        <button className="w-full mt-4 py-3 text-center text-kaia-primary font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
          {t("common.loadMore", "Load More")}
        </button>
      </div>
    </div>
  );
};
