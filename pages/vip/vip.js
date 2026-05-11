const app = getApp()

Page({
  data: {
    userInfo: null,
    remainingCount: 10,
    usedCount: 0,
    totalUsage: 0,
    historyCount: 0
  },

  onLoad: function () {
    this.loadUserInfo()
    this.loadUsageStats()
    this.loadHistoryCount()
  },

  onShow: function() {
    this.loadUserInfo()
    this.loadUsageStats()
  },

  loadUserInfo: function () {
    const userInfo = app.globalData.userInfo
    this.setData({
      userInfo: userInfo
    })
  },

  loadUsageStats: function () {
    const todayCount = app.getTodayUsageCount()
    const remainingCount = app.getRemainingCount()
    
    const allUsage = wx.getStorageSync('totalUsage') || 0
    
    this.setData({
      remainingCount: remainingCount,
      usedCount: todayCount,
      totalUsage: allUsage
    })
  },

  loadHistoryCount: function () {
    const history = wx.getStorageSync('history') || []
    this.setData({
      historyCount: history.length
    })
  },

  previewHistory: function () {
    wx.showToast({
      title: '可在首页查看历史记录',
      icon: 'none'
    })
  },

  clearHistory: function () {
    wx.showModal({
      title: '提示',
      content: '确定清空所有历史记录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('history')
          this.setData({
            historyCount: 0
          })
          wx.showToast({
            title: '已清空',
            icon: 'success'
          })
        }
      }
    })
  },

  showTerms: function () {
    wx.showModal({
      title: '服务协议',
      content: '用户使用本服务需遵守相关规定，不得用于非法用途。详情请见官方网站。',
      showCancel: false
    })
  },

  showPrivacy: function () {
    wx.showModal({
      title: '隐私政策',
      content: '我们重视用户隐私，所有数据均加密存储，不会泄露给第三方。',
      showCancel: false
    })
  },

  showHelp: function () {
    wx.showModal({
      title: '帮助中心',
      content: '如有问题，请联系客服：support@magicwatermark.com',
      showCancel: false
    })
  },

  showAbout: function () {
    wx.showModal({
      title: '关于魔法去水印',
      content: '版本：V1.0\n魔法去水印是一款便捷的图片和视频水印去除工具。\n\n如有建议或问题，欢迎反馈！',
      showCancel: false
    })
  }
})
