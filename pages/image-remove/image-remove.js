const app = getApp()

Page({
  data: {
    imageSrc: '',
    showMask: false,
    maskBox: { x: 0, y: 0, width: 100, height: 50 },
    currentTool: 'brush',
    selectedAlgorithm: 'repair',
    isProcessing: false,
    maskPositions: []
  },

  startX: 0,
  startY: 0,
  isDrawing: false,

  chooseImage: function () {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0]
        this.setData({
          imageSrc: tempFilePath,
          maskPositions: []
        })
        this.loadImage(tempFilePath)
      },
      fail: () => {
        wx.showToast({
          title: '选择图片失败',
          icon: 'none'
        })
      }
    })
  },

  loadImage: function (src) {
    const ctx = wx.createCanvasContext('imageCanvas')
    
    wx.getImageInfo({
      src: src,
      success: (info) => {
        const canvasWidth = info.width
        const canvasHeight = info.height
        
        ctx.drawImage(src, 0, 0, canvasWidth, canvasHeight)
        ctx.draw()
        
        this.setData({
          canvasWidth: canvasWidth,
          canvasHeight: canvasHeight
        })
      }
    })
  },

  selectTool: function (tool) {
    this.setData({
      currentTool: tool
    })
  },

  onTouchStart: function (e) {
    this.isDrawing = true
    const touch = e.touches[0]
    this.startX = touch.x
    this.startY = touch.y
    
    this.setData({
      showMask: true,
      maskBox: {
        x: touch.x - 50,
        y: touch.y - 25,
        width: 100,
        height: 50
      }
    })
  },

  onTouchMove: function (e) {
    if (!this.isDrawing) return
    
    const touch = e.touches[0]
    const width = Math.abs(touch.x - this.startX)
    const height = Math.abs(touch.y - this.startY)
    
    this.setData({
      maskBox: {
        x: Math.min(this.startX, touch.x),
        y: Math.min(this.startY, touch.y),
        width: width || 100,
        height: height || 50
      }
    })
  },

  onTouchEnd: function () {
    this.isDrawing = false
    
    if (this.data.maskBox.width > 10 && this.data.maskBox.height > 10) {
      this.data.maskPositions.push({
        x: this.data.maskBox.x,
        y: this.data.maskBox.y,
        width: this.data.maskBox.width,
        height: this.data.maskBox.height
      })
    }
    
    this.setData({
      showMask: false
    })
  },

  clearMask: function () {
    this.setData({
      maskPositions: [],
      showMask: false
    })
    
    const ctx = wx.createCanvasContext('imageCanvas')
    ctx.drawImage(this.data.imageSrc, 0, 0)
    ctx.draw()
  },

  selectAlgorithm: function (algorithm) {
    this.setData({
      selectedAlgorithm: algorithm
    })
  },

  processImage: function () {
    if (this.data.maskPositions.length === 0) {
      wx.showToast({
        title: '请先框选水印区域',
        icon: 'none'
      })
      return
    }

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

      const mockResultUrl = this.data.imageSrc
      
      const history = wx.getStorageSync('history') || []
      history.unshift({
        id: Date.now(),
        type: 'image',
        originalUrl: this.data.imageSrc,
        resultUrl: mockResultUrl,
        createdAt: new Date().toISOString()
      })
      wx.setStorageSync('history', history.slice(0, 20))

      wx.navigateTo({
        url: `/pages/result/result?url=${encodeURIComponent(mockResultUrl)}&original=${encodeURIComponent(this.data.imageSrc)}`
      })

      this.setData({ isProcessing: false })
    }, 2000)
  },

  goBack: function () {
    this.setData({
      imageSrc: '',
      maskPositions: []
    })
  }
})