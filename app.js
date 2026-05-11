App({
  onLaunch: function () {
    this.initCloud()
    this.checkLogin()
  },

  onShow: function () {
    console.log('App Show')
  },

  onHide: function () {
    console.log('App Hide')
  },

  initCloud: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'magic-watermark-xxxxxx',
        traceUser: true
      })
    }
  },

  checkLogin: function () {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.userInfo']) {
          wx.getUserInfo({
            success: (userInfo) => {
              this.globalData.userInfo = userInfo.userInfo
              if (this.userInfoReadyCallback) {
                this.userInfoReadyCallback(userInfo)
              }
            }
          })
        }
      }
    })
  },

  globalData: {
    userInfo: null
  },

  getTodayUsageCount: function() {
    const today = new Date().toDateString()
    const usageData = wx.getStorageSync('dailyUsage') || {}
    
    if (usageData.date !== today) {
      return 0
    }
    return usageData.count || 0
  },

  incrementUsageCount: function() {
    const today = new Date().toDateString()
    const usageData = wx.getStorageSync('dailyUsage') || {}
    
    if (usageData.date !== today) {
      usageData.date = today
      usageData.count = 0
    }
    
    usageData.count += 1
    wx.setStorageSync('dailyUsage', usageData)
    return usageData.count
  },

  canUse: function() {
    const count = this.getTodayUsageCount()
    return count < 10
  },

  getRemainingCount: function() {
    const count = this.getTodayUsageCount()
    return Math.max(0, 10 - count)
  }
})