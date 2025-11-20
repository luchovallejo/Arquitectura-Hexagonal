class ProgressResponseDTO {
  constructor(data) {
    this.userId = data.userId;
    this.userName = data.userName;
    this.period = data.period;
    this.global = data.global;
    this.byGesture = data.byGesture;
    this.trends = data.trends;
    this.recentSessions = data.recentSessions;
  }

  toJSON() {
    return {
      userId: this.userId,
      userName: this.userName,
      period: this.period,
      global: this.global,
      byGesture: this.byGesture,
      trends: this.trends,
      recentSessions: this.recentSessions
    };
  }
}

module.exports = ProgressResponseDTO;