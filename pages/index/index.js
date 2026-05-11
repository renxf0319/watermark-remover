const app = getApp()

Page({
  data: {
    remainingCount: 10,
    historyList: []
  },

  onLoad: function () {
    this.loadUserInfo()
    this.loadHistory()
  },

  onShow: function() {
    this.loadUserInfo()
  },

  loadUserInfo: function () {
    const remainingCount = app.getRemainingCount()
    this.setData({
      remainingCount: remainingCount
    })
  },

  loadHistory: function () {
    const history = wx.getStorageSync('history') || []
    this.setData({
      historyList: history.slice(0, 10)
    })
  },

  goToImageRemove: function () {
    wx.navigateTo({
      url: '/pages/image-remove/image-remove'
    })
  },

  goToVideoRemove: function () {
    wx.navigateTo({
      url: '/pages/video-remove/video-remove'
    })
  },

  goToVip: function () {
    wx.switchTab({
      url: '/pages/vip/vip'
    })
  },

  previewHistory: function (e) {
    const item = e.currentTarget.dataset.item
    wx.navigateTo({
      url: `/pages/result/result?url=${encodeURIComponent(item.resultUrl)}&original=${encodeURIComponent(item.originalUrl)}`
    })
  },

  clearHistory: function () {
    wx.showModal({
      title: '提示',
      content: '确定清空历史记录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('history')
          this.setData({
            historyList: []
          })
          wx.showToast({
            title: '已清空',
            icon: 'success'
          })
        }
      }
    })
  }
})