Page({
  data: {
    resultUrl: '',
    originalUrl: '',
    type: 'image',
    activeTab: 'result'
  },

  onLoad: function (options) {
    this.setData({
      resultUrl: decodeURIComponent(options.url || ''),
      originalUrl: decodeURIComponent(options.original || ''),
      type: options.type || 'image'
    })
  },

  switchTab: function (tab) {
    this.setData({
      activeTab: tab
    })
  },

  saveToAlbum: function () {
    wx.showLoading({
      title: '保存中...',
      mask: true
    })

    wx.saveImageToPhotosAlbum({
      filePath: this.data.resultUrl,
      success: () => {
        wx.hideLoading()
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        })
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    })
  },

  shareToFriend: function () {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
    
    wx.showToast({
      title: '请点击右上角分享',
      icon: 'none'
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
  }
})