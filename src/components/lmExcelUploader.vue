<template>
  <div class="excel-uploader">
    <Button 
      type="primary" 
      icon="ios-cloud-upload" 
      @click="selectFile" 
      :disabled="isUploading"
    >
      {{ name }}
    </Button>

    <!-- 上传进度条 -->
    <div class="progress-bar" v-if="progress > 0 && progress < 100">
      <div class="progress" :style="{ width: progress + '%' }"></div>
      <span class="progress-text">{{ progress }}%</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ExcelUploader',
  props: {
    // 是否正在上传（由父组件控制）
    isUploading: {
      type: Boolean,
      default: false
    },
    // 上传进度（由父组件控制）
    progress: {
      type: Number,
      default: 0
    },name:{
      type: String,
      default: "导入"
    }
  },
  data() {
    return {
      fileInput: null // 文件输入元素
    }
  },

  mounted() {
    this.initFileInput()
  },

  beforeUnmount() {
    this.cleanupFileInput()
  },

  methods: {
    /**
     * 初始化文件输入元素
     */
    initFileInput() {
      this.fileInput = document.createElement('input')
      this.fileInput.type = 'file'
      this.fileInput.accept = '.xlsx,.xls,.csv'
      this.fileInput.style.display = 'none'
      this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e))
      document.body.appendChild(this.fileInput)
    },

    /**
     * 清理文件输入元素
     */
    cleanupFileInput() {
      if (this.fileInput?.parentNode) {
        this.fileInput.removeEventListener('change', (e) => this.handleFileSelect(e))
        this.fileInput.parentNode.removeChild(this.fileInput)
        this.fileInput = null
      }
    },

    /**
     * 选择文件 - 打开文件选择对话框
     */
    selectFile() {
      if (this.isUploading) return

      // 触发文件选择
      this.fileInput.value = ''
      this.fileInput.click()
    },

    /**
     * 处理文件选择
     */
    handleFileSelect(event) {
      const file = event.target.files[0]
      if (!file) return

      // 验证文件格式
      if (this.validateFileFormat(file)) {
        // 通知父组件处理文件上传
        this.$emit('upload-file', file)
      } else {
        this.$emit('file-error', '请选择Excel或CSV格式文件（.xlsx, .xls, .csv）')
      }
    },

    /**
     * 验证文件格式
     */
    validateFileFormat(file) {
      const allowedExts = ['xlsx', 'xls', 'csv']
      const ext = file.name.split('.').pop().toLowerCase()
      return allowedExts.includes(ext)
    }
  }
}
</script>

<style scoped>
.excel-uploader {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background-color: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
  position: relative;
  width: 200px;
}

.progress {
  height: 100%;
  background-color: #2d8cf0;
  transition: width 0.3s ease;
}

.progress-text {
  position: absolute;
  right: -40px;
  top: -2px;
  font-size: 12px;
  color: #666;
}
</style>