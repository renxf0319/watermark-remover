const app = getApp()

Page({
  data: {
    videoSrc: '',
    duration: 0,
    currentTime: 0,
    progress: 0,
    timeRange: { start: 0, end: 0 },
    maskPosition: { x: 10, y: 10, width: 20, height: 10 },
    isProcessing: false
  },

  chooseVideo: function () {
    wx.chooseVideo({
      sourceType: ['album'],
      compressed: true,
      success: (res) => {
        this.setData({
          videoSrc: res.tempFilePath,
          duration: res.duration,
          timeRange: {
            start: 0,
            end: res.duration
          }
        })
      },
      fail: () => {
        wx.showToast({
          title: '选择视频失败',
          icon: 'none'
        })
      }
    })
  },

  onLoadedMetadata: function (e) {
    const duration = e.detail.duration
    this.setData({
      duration: duration,
      timeRange: {
        start: 0,
        end: duration
      }
    })
  },

  onTimeUpdate: function (e) {
    const currentTime = e.detail.currentTime
    const progress = (currentTime / this.data.duration) * 100
    this.setData({
      currentTime: currentTime,
      progress: progress
    })
  },

  setMarker: function (type) {
    const newRange = { ...this.data.timeRange }
    newRange[type] = this.data.currentTime
    this.setData({
      timeRange: newRange
    })
  },

  formatTime: function (seconds) {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  },

  onMaskXChange: function (e) {
    const newPosition = { ...this.data.maskPosition }
    newPosition.x = e.detail.value
    this.setData({ maskPosition: newPosition })
  },

  onMaskYChange: function (e) {
    const newPosition = { ...this.data.maskPosition }
    newPosition.y = e.detail.value
    this.setData({ maskPosition: newPosition })
  },

  onMaskWidthChange: function (e) {
    const newPosition = { ...this.data.maskPosition }
    newPosition.width = e.detail.value
    this.setData({ maskPosition: newPosition })
  },

  onMaskHeightChange: function (e) {
    const newPosition = { ...this.data.maskPosition }
    newPosition.height = e.detail.value
    this.setData({ maskPosition: newPosition })
  },

  processVideo: function () {
    if (!app.canUse()) {
      wx.showModal({
        title: '今日次数已用完',
        content: '每位用户每天可免费使用10次，明天00:00自动刷新',
        showCancel: false,
        confirmText: '我知道了'
      })
      return
    }

    this.setData({ isProcessing: true })

    wx.showLoading({
      title: '处理中...',
      mask: true
    })

    setTimeout(() => {
      wx.hideLoading()
      
      app.incrementUsageCount()

      const mockResultUrl = this.data.videoSrc
      
      const history = wx.getStorageSync('history') || []
      history.unshift({
        id: Date.now(),
        type: 'video',
        originalUrl: this.data.videoSrc,
        resultUrl: mockResultUrl,
        createdAt: new Date().toISOString()
      })
      wx.setStorageSync('history', history.slice(0, 20))

      wx.navigateTo({
        url: `/pages/result/result?url=${encodeURIComponent(mockResultUrl)}&original=${encodeURIComponent(this.data.videoSrc)}&type=video`
      })

      this.setData({ isProcessing: false })
    }, 5000)
  },

  goBack: function () {
    this.setData({
      videoSrc: '',
      duration: 0,
      timeRange: { start: 0, end: 0 }
    })
  }
})