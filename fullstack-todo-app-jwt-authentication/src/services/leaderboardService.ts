import { LeaderboardMetric, LeaderboardRepository } from '../repositories/leaderboardRepository';
import { learningDate, moveDate } from './learningActivity';

export interface LeaderboardPlayer {
  rank: number;
  name: string;
  coins: number;
  stars: number;
  isCurrentUser: boolean;
}

export class LeaderboardService {
  constructor(
    private readonly leaderboardRepository: LeaderboardRepository,
    private readonly now = () => new Date(),
  ) {}

  async getPeriodLeaderboard(currentUserId: string, period: 'week' | 'month', metric: LeaderboardMetric) {
    const today = learningDate(this.now());
    const from = period === 'month' ? moveDate(today, 1 - today.getUTCDate())
      : moveDate(today, -((today.getUTCDay() + 6) % 7));
    const rows = await this.leaderboardRepository.findPeriodTotals(from, today, metric);
    return rows
      .map(row => ({ id: row.id, name: row.email.split('@')[0], value: row.value }))
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, 'vi') || a.id.localeCompare(b.id))
      .map(({ id, name, value }, index) => ({ rank: index + 1, name, value, isCurrentUser: id === currentUserId }));
  }

  async getLeaderboard(currentUserId: string): Promise<LeaderboardPlayer[]> {
    const rows = await this.leaderboardRepository.findAllRanked();

    // rows đã sort theo coinBalance ở tầng Repository -> rank = vị trí + 1
    return rows.map((row, index) => ({
      rank: index + 1,
      name: row.email.split('@')[0],
      coins: row.coinBalance,
      stars: row.totalStars,
      isCurrentUser: row.id === currentUserId,
    }));
  }
}
