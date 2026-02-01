<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { ElMessage, ElMessageBox, ElDropdown, ElDropdownMenu, ElDropdownItem } from 'element-plus'
import 'element-plus/dist/index.css'

// 假数据 - 模拟用户信息
const mockUser = {
  id: 1,
  name: '作家小明',
  isAuthor: true
}

// 假数据 - 书籍列表
const mockBooks = [
  {
    id: 1,
    title: '星辰变',
    cover: 'https://picsum.photos/200/300?random=1',
    tags: ['玄幻', '修仙', '热血'],
    introduction: '一本关于星辰变化的玄幻小说...',
    category: '玄幻',
    chapters: 25,
    status: '连载中'
  },
  {
    id: 2,
    title: '都市神医',
    cover: 'https://picsum.photos/200/300?random=2',
    tags: ['都市', '神医', '逆袭'],
    introduction: '讲述一位神医在都市的传奇故事...',
    category: '都市',
    chapters: 15,
    status: '连载中'
  }
]

// 假数据 - 最后一章
const mockLastChapter = {
  id: 35,
  bookId: 1,
  title: '第二十五章：星辰之力',
  content: '...上一章的内容...',
  chapterNumber: 25,
  createdAt: '2024-01-15 10:30:00'
}

// 状态管理
const isFirstBook = ref(false)
const bookInfo = ref({
  title: '',
  cover: null,
  tags: [],
  introduction: '',
  category: ''
})

const tempChapter = ref({
  id: null,
  title: '',
  content: '',
  bookId: null,
  chapterNumber: 0,
  status: 'draft', // draft, saving, published
  lastSaved: null
})

const lastChapter = ref(null)
const isSaving = ref(false)
const autoSaveInterval = ref(null)
const chapters = ref([])
const showPreview = ref(false)
const showBookForm = ref(false)
const availableTags = ['玄幻', '修仙', '都市', '言情', '科幻', '历史', '悬疑', '恐怖', '武侠', '游戏']
const categories = ['玄幻', '都市', '科幻', '历史', '言情', '悬疑', '武侠', '其他']

// 新增：编辑设置
const editorSettings = ref({
  lineHeight: 1.8, // 行高
  indentSize: 2, // 缩进字符数
  indentChar: '　', // 缩进字符（全角空格）
  fontSize: 16, // 字体大小
  paragraphSpacing: 1, // 段间距（行数）
  autoIndent: true, // 自动首行缩进
  textAlign: 'left', // 对齐方式
})

// 行高选项
const lineHeightOptions = [
  { label: '紧凑 (1.5)', value: 1.5 },
  { label: '标准 (1.8)', value: 1.8 },
  { label: '宽松 (2.0)', value: 2.0 },
  { label: '舒适 (2.2)', value: 2.2 },
  { label: '宽裕 (2.5)', value: 2.5 }
]

// 缩进选项
const indentOptions = [
  { label: '无缩进', value: 0 },
  { label: '2字符', value: 2 },
  { label: '4字符', value: 4 },
  { label: '6字符', value: 6 }
]

// 字体大小选项
const fontSizeOptions = [
  { label: '小 (14px)', value: 14 },
  { label: '标准 (16px)', value: 16 },
  { label: '大 (18px)', value: 18 },
  { label: '特大 (20px)', value: 20 }
]

// 对齐方式选项
const alignOptions = [
  { label: '左对齐', value: 'left' },
  { label: '两端对齐', value: 'justify' },
  { label: '居中对齐', value: 'center' }
]

// 段落间距选项
const spacingOptions = [
  { label: '紧凑 (0.5行)', value: 0.5 },
  { label: '标准 (1行)', value: 1 },
  { label: '宽松 (1.5行)', value: 1.5 },
  { label: '宽裕 (2行)', value: 2 }
]

// 计算属性
const wordCount = computed(() => {
  return tempChapter.value.content.length
})

const characterCount = computed(() => {
  return tempChapter.value.content.replace(/\s/g, '').length
})

// 新增：计算段落数量
const paragraphCount = computed(() => {
  return tempChapter.value.content.split('\n\n').filter(p => p.trim()).length
})

// 新增：编辑器样式
const editorStyle = computed(() => {
  return {
    'line-height': editorSettings.value.lineHeight,
    'font-size': `${editorSettings.value.fontSize}px`,
    'text-align': editorSettings.value.textAlign,
    'text-indent': editorSettings.value.autoIndent ?
        `${editorSettings.value.indentSize}em` : '0'
  }
})

// 新增：预览样式
const previewStyle = computed(() => {
  return {
    'line-height': editorSettings.value.lineHeight,
    'font-size': `${editorSettings.value.fontSize}px`,
    'text-align': editorSettings.value.textAlign,
    'text-indent': editorSettings.value.autoIndent ?
        `${editorSettings.value.indentSize}em` : '0',
    'margin-bottom': `${editorSettings.value.paragraphSpacing}em`
  }
})

// 初始化检查
const checkIfFirstBook = () => {
  // 使用假数据判断
  setTimeout(() => {
    if (mockBooks.length === 0) {
      isFirstBook.value = true
      showBookForm.value = true
    } else {
      isFirstBook.value = false
      lastChapter.value = { ...mockLastChapter }
      chapters.value = [...mockBooks]

      // 设置临时章节的章节号
      if (lastChapter.value) {
        tempChapter.value.chapterNumber = lastChapter.value.chapterNumber + 1
        tempChapter.value.bookId = lastChapter.value.bookId
      }
    }
  }, 500)
}

// 上传书籍信息（第一本书时使用）
const uploadBookInfo = async () => {
  if (!bookInfo.value.title || !bookInfo.value.category) {
    ElMessage.error('请填写书名和分类')
    return
  }

  try {
    // 模拟上传延迟
    isSaving.value = true
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 创建新书
    const newBook = {
      id: mockBooks.length + 1,
      title: bookInfo.value.title,
      cover: bookInfo.value.cover ? URL.createObjectURL(bookInfo.value.cover) : 'https://picsum.photos/200/300?random=' + (mockBooks.length + 1),
      tags: bookInfo.value.tags,
      introduction: bookInfo.value.introduction,
      category: bookInfo.value.category,
      chapters: 0,
      status: '连载中'
    }

    mockBooks.push(newBook)
    chapters.value = [...mockBooks]

    // 设置当前书籍ID
    tempChapter.value.bookId = newBook.id
    tempChapter.value.chapterNumber = 1

    isFirstBook.value = false
    showBookForm.value = false

    ElMessage.success('书籍创建成功！现在可以开始创作第一章了')

  } catch (error) {
    ElMessage.error('创建书籍失败')
  } finally {
    isSaving.value = false
  }
}

// 选择已存在的书籍
const selectBook = (bookId) => {
  const book = chapters.value.find(b => b.id === bookId)
  if (book) {
    tempChapter.value.bookId = bookId
    // 模拟获取该书籍的最后一章
    const mockChapter = {
      id: Math.floor(Math.random() * 100) + 50,
      chapterNumber: book.chapters,
      title: `第${book.chapters}章：新的开始`
    }
    lastChapter.value = mockChapter
    tempChapter.value.chapterNumber = book.chapters + 1
    ElMessage.success(`已选择书籍：${book.title}`)
  }
}

// 新增：自动应用段落缩进
const applyAutoIndent = (text) => {
  if (!editorSettings.value.autoIndent) return text

  // 按段落分割
  const paragraphs = text.split('\n\n')
  const indent = editorSettings.value.indentChar.repeat(editorSettings.value.indentSize)

  // 对每个段落应用缩进
  return paragraphs.map(paragraph => {
    let lines = paragraph.split('\n')
    // 只对第一行应用缩进
    if (lines.length > 0 && lines[0].trim()) {
      lines[0] = indent + lines[0]
    }
    return lines.join('\n')
  }).join('\n\n')
}

// 新增：格式化文本（优化版）
const formatText = () => {
  let content = tempChapter.value.content

  // 应用自动缩进
  if (editorSettings.value.autoIndent) {
    content = applyAutoIndent(content)
  }

  // 标准化段落间距
  if (editorSettings.value.paragraphSpacing > 0) {
    // 替换连续空行为指定空行数
    const targetSpacing = '\n'.repeat(Math.max(1, Math.round(editorSettings.value.paragraphSpacing)))
    content = content.replace(/\n{3,}/g, targetSpacing + targetSpacing)
  }

  tempChapter.value.content = content
  ElMessage.success('已应用格式优化')
}

// 自动保存草稿
const autoSaveDraft = () => {
  if (!tempChapter.value.content.trim() && !tempChapter.value.title.trim()) {
    return
  }

  isSaving.value = true

  // 模拟保存到临时表
  setTimeout(() => {
    tempChapter.value.lastSaved = new Date().toLocaleTimeString()
    tempChapter.value.status = 'draft'

    // 保存到 localStorage 作为备份
    localStorage.setItem(`chapter_draft_${tempChapter.value.bookId}`,
        JSON.stringify(tempChapter.value))

    // 保存编辑器设置
    localStorage.setItem('editor_settings', JSON.stringify(editorSettings.value))

    console.log('自动保存成功:', tempChapter.value)
    isSaving.value = false
  }, 800)
}

// 开始自动保存
const startAutoSave = () => {
  autoSaveInterval.value = setInterval(() => {
    autoSaveDraft()
  }, 30000) // 每30秒自动保存一次
}

// 手动保存草稿
const saveDraft = () => {
  if (!tempChapter.value.bookId) {
    ElMessage.warning('请先选择或创建书籍')
    return
  }

  autoSaveDraft()
  ElMessage.success('草稿已保存')
}

// 预览章节
const previewChapter = () => {
  if (!tempChapter.value.title || !tempChapter.value.content) {
    ElMessage.warning('请填写章节标题和内容')
    return
  }

  showPreview.value = true
}

// 发布章节
const publishChapter = async () => {
  if (!tempChapter.value.title.trim()) {
    ElMessage.error('请输入章节标题')
    return
  }

  if (!tempChapter.value.content.trim()) {
    ElMessage.error('请输入章节内容')
    return
  }

  try {
    isSaving.value = true

    // 先格式化文本
    formatText()

    // 模拟发布到正式表
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 更新书籍章节数
    const bookIndex = mockBooks.findIndex(b => b.id === tempChapter.value.bookId)
    if (bookIndex !== -1) {
      mockBooks[bookIndex].chapters += 1
    }

    // 清除本地草稿
    localStorage.removeItem(`chapter_draft_${tempChapter.value.bookId}`)

    // 重置临时章节
    const nextChapterNumber = tempChapter.value.chapterNumber + 1
    tempChapter.value = {
      id: null,
      title: '',
      content: '',
      bookId: tempChapter.value.bookId,
      chapterNumber: nextChapterNumber,
      status: 'draft',
      lastSaved: null
    }

    ElMessage.success('章节发布成功！')
    showPreview.value = false

  } catch (error) {
    ElMessage.error('发布失败')
  } finally {
    isSaving.value = false
  }
}

// 加载上次的草稿
const loadLastDraft = () => {
  if (tempChapter.value.bookId) {
    const draft = localStorage.getItem(`chapter_draft_${tempChapter.value.bookId}`)
    if (draft) {
      ElMessageBox.confirm(
          '检测到未保存的草稿，是否加载？',
          '提示',
          {
            confirmButtonText: '加载',
            cancelButtonText: '重新开始',
            type: 'warning'
          }
      ).then(() => {
        const draftData = JSON.parse(draft)
        tempChapter.value = { ...tempChapter.value, ...draftData }
        ElMessage.success('草稿加载成功')
      }).catch(() => {
        localStorage.removeItem(`chapter_draft_${tempChapter.value.bookId}`)
      })
    }
  }

  // 加载编辑器设置
  const savedSettings = localStorage.getItem('editor_settings')
  if (savedSettings) {
    editorSettings.value = JSON.parse(savedSettings)
  }
}

// 封面图片处理
const handleCoverUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      ElMessage.error('图片大小不能超过5MB')
      return
    }
    bookInfo.value.cover = file
  }
}

// 标签处理
const handleTagAdd = (tag) => {
  if (tag && !bookInfo.value.tags.includes(tag)) {
    bookInfo.value.tags.push(tag)
  }
}

const handleTagRemove = (tag) => {
  bookInfo.value.tags = bookInfo.value.tags.filter(t => t !== tag)
}

// 新增：应用段落格式
const applyParagraphFormat = () => {
  formatText()
}

// 新增：重置格式设置
const resetFormatSettings = () => {
  editorSettings.value = {
    lineHeight: 1.8,
    indentSize: 2,
    indentChar: '　',
    fontSize: 16,
    paragraphSpacing: 1,
    autoIndent: true,
    textAlign: 'left'
  }
  ElMessage.success('已重置为默认格式')
}

// 生命周期
onMounted(() => {
  checkIfFirstBook()
  startAutoSave()

  // 模拟从服务器加载上次草稿
  setTimeout(() => {
    loadLastDraft()
  }, 1000)
})

onUnmounted(() => {
  if (autoSaveInterval.value) {
    clearInterval(autoSaveInterval.value)
  }
})

// 监听编辑器设置变化，自动应用格式
watch(editorSettings, (newSettings) => {
  // 保存设置
  localStorage.setItem('editor_settings', JSON.stringify(newSettings))

  // 如果内容不为空，自动应用格式
  if (tempChapter.value.content.trim() && newSettings.autoIndent) {
    // 防抖处理，避免频繁触发
    clearTimeout(window.formatTimer)
    window.formatTimer = setTimeout(() => {
      formatText()
    }, 1000)
  }
}, { deep: true })
</script>

<template>
  <div class="author-write-page">
    <!-- 导航栏 -->
    <div class="write-header">
      <h2>创作中心</h2>
      <div class="header-actions">
        <!-- 新增：格式工具栏 -->
        <el-dropdown trigger="click">
          <el-button>
            格式设置
          </el-button>
          <template #dropdown>
            <el-dropdown-menu style="width: 300px; padding: 15px;">
              <div class="format-settings-dropdown">
                <div class="format-setting-item">
                  <span class="setting-label">行高：</span>
                  <el-select v-model="editorSettings.lineHeight" size="small"
                             style="width: 120px;">
                    <el-option
                        v-for="option in lineHeightOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                    />
                  </el-select>
                </div>

                <div class="format-setting-item">
                  <span class="setting-label">字体大小：</span>
                  <el-select v-model="editorSettings.fontSize" size="small" style="width: 120px;">
                    <el-option
                        v-for="option in fontSizeOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                    />
                  </el-select>
                </div>

                <div class="format-setting-item">
                  <span class="setting-label">对齐方式：</span>
                  <el-select v-model="editorSettings.textAlign" size="small" style="width: 120px;">
                    <el-option
                        v-for="option in alignOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                    />
                  </el-select>
                </div>

                <div class="format-setting-item">
                  <el-checkbox v-model="editorSettings.autoIndent">
                    自动首行缩进
                  </el-checkbox>
                </div>

                <div v-if="editorSettings.autoIndent" class="format-setting-item indent-setting">
                  <span class="setting-label">缩进大小：</span>
                  <el-select v-model="editorSettings.indentSize" size="small" style="width: 120px;">
                    <el-option
                        v-for="option in indentOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                    />
                  </el-select>
                </div>

                <div class="format-setting-item">
                  <span class="setting-label">段落间距：</span>
                  <el-select v-model="editorSettings.paragraphSpacing" size="small" style="width: 120px;">
                    <el-option
                        v-for="option in spacingOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                    />
                  </el-select>
                </div>

                <div class="format-actions">
                  <el-button size="small" @click="applyParagraphFormat">
                    应用格式
                  </el-button>
                  <el-button size="small" @click="resetFormatSettings">
                    重置设置
                  </el-button>
                </div>
              </div>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <el-button @click="saveDraft" :loading="isSaving">
          {{ isSaving ? '保存中...' : '保存草稿' }}
        </el-button>
        <el-button type="primary" @click="previewChapter">
          预览并发布
        </el-button>
      </div>
    </div>

    <!-- 书籍选择/创建区域 -->
    <div class="book-section" v-if="!isFirstBook && !showBookForm">
      <div class="book-selector">
        <el-select
            v-model="tempChapter.bookId"
            placeholder="选择要创作的书籍"
            @change="selectBook"
            style="width: 300px; margin-right: 20px;"
        >
          <el-option
              v-for="book in chapters"
              :key="book.id"
              :label="book.title"
              :value="book.id"
          >
            <div style="display: flex; align-items: center;">
              <img :src="book.cover" style="width: 40px; height: 60px; object-fit: cover; margin-right: 10px;">
              <div>
                <div>{{ book.title }}</div>
                <div style="font-size: 12px; color: #666;">
                  {{ book.category }} · {{ book.chapters }}章
                </div>
              </div>
            </div>
          </el-option>
        </el-select>

        <el-button type="success" @click="showBookForm = true">
          创建新书
        </el-button>
      </div>

      <div v-if="lastChapter" class="last-chapter-info">
        <h4>上一章信息</h4>
        <p><strong>章节：</strong>第{{ lastChapter.chapterNumber }}章 {{ lastChapter.title }}</p>
        <p><strong>创作时间：</strong>{{ lastChapter.createdAt }}</p>
      </div>
    </div>

    <!-- 新书创建表单 -->
    <div class="book-form" v-if="showBookForm">
      <h3>创建新书</h3>
      <el-form :model="bookInfo" label-width="80px">
        <el-form-item label="书名" required>
          <el-input v-model="bookInfo.title" placeholder="请输入书名" />
        </el-form-item>

        <el-form-item label="分类" required>
          <el-select v-model="bookInfo.category" placeholder="请选择分类">
            <el-option
                v-for="category in categories"
                :key="category"
                :label="category"
                :value="category"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="封面">
          <div class="cover-upload">
            <input
                type="file"
                accept="image/*"
                @change="handleCoverUpload"
                style="display: none;"
                id="cover-upload"
            >
            <label for="cover-upload" class="upload-label">
              <div v-if="!bookInfo.cover" class="upload-placeholder">
                <i class="el-icon-plus"></i>
                <div>上传封面</div>
              </div>
              <img v-else :src="URL.createObjectURL(bookInfo.cover)" class="cover-preview">
            </label>
          </div>
        </el-form-item>

        <el-form-item label="标签">
          <el-select
              v-model="bookInfo.tags"
              multiple
              filterable
              allow-create
              placeholder="选择或输入标签"
              style="width: 100%;"
          >
            <el-option
                v-for="tag in availableTags"
                :key="tag"
                :label="tag"
                :value="tag"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="简介">
          <el-input
              v-model="bookInfo.introduction"
              type="textarea"
              :rows="4"
              placeholder="请输入书籍简介"
              maxlength="500"
              show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="uploadBookInfo" :loading="isSaving">
            创建书籍
          </el-button>
          <el-button @click="showBookForm = false" v-if="!isFirstBook">
            返回
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 章节创作区域 -->
    <div class="chapter-write-area" v-if="!showBookForm">
      <div class="chapter-header">
        <div class="chapter-title-input">
          <el-input
              v-model="tempChapter.title"
              placeholder="请输入章节标题，例如：第一章 新的开始"
              size="large"
          />
          <div class="chapter-number">
            第 {{ tempChapter.chapterNumber }} 章
          </div>
        </div>

        <!-- 新增：格式信息展示 -->
        <div class="format-info">
          <span>行高: {{ editorSettings.lineHeight }}x</span>
          <span v-if="editorSettings.autoIndent"> | 缩进: {{ editorSettings.indentSize }}字符</span>
          <span> | 字号: {{ editorSettings.fontSize }}px</span>
        </div>

        <div class="save-info" v-if="tempChapter.lastSaved">
          上次保存: {{ tempChapter.lastSaved }}
        </div>
      </div>

      <div class="editor-container">
        <!-- 新增：编辑器工具栏 -->
        <div class="editor-toolbar">
          <div class="toolbar-left">
            <el-button-group>
              <el-button
                  size="small"
                  @click="editorSettings.autoIndent = !editorSettings.autoIndent"
                  :type="editorSettings.autoIndent ? 'primary' : ''"
              >
                {{ editorSettings.autoIndent ? '已开启' : '未开启' }}缩进
              </el-button>
              <el-button size="small" @click="applyParagraphFormat">
                优化段落
              </el-button>
            </el-button-group>
          </div>
          <div class="toolbar-right">
            <span class="stats-info">
              段落: {{ paragraphCount }} | 字数: {{ wordCount }} | 字符: {{ characterCount }}
            </span>
          </div>
        </div>

        <div class="editor-wrapper">
          <el-input
              v-model="tempChapter.content"
              type="textarea"
              :rows="20"
              placeholder="开始你的创作..."
              resize="none"
              class="chapter-editor"
              :style="editorStyle"
          />

          <!-- 新增：格式示例 -->
          <div class="format-example" v-if="!tempChapter.content">
            <div class="example-title">格式示例：</div>
            <div class="example-text" :style="editorStyle">
              <p>　　这是一个示例段落，展示了当前的格式设置。当您开始输入时，系统会自动应用您选择的格式。</p>
              <p>　　您可以调整行高、缩进、字体大小等参数，找到最适合您创作习惯的设置。</p>
            </div>
          </div>
        </div>

        <div class="editor-tools">
          <div class="word-count">
            <span>当前格式：{{ editorSettings.lineHeight }}倍行高</span>
            <span v-if="editorSettings.autoIndent" style="margin-left: 20px;">
              首行缩进{{ editorSettings.indentSize }}字符
            </span>
          </div>
          <div class="auto-save-status" :class="{ saving: isSaving }">
            {{ isSaving ? '保存中...' : '已开启自动保存' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 预览模态框 -->
    <el-dialog
        v-model="showPreview"
        title="章节预览"
        width="800px"
        :close-on-click-modal="false"
        class="preview-dialog"
    >
      <div class="preview-content">
        <h2>{{ tempChapter.title }}</h2>
        <div
            class="preview-text"
            :style="previewStyle"
            v-html="tempChapter.content.replace(/\n/g, '<br>').replace(/\n\n/g, '<br><br>')"
        >
        </div>
        <div class="preview-stats">
          <p>字数：{{ wordCount }} | 字符数：{{ characterCount }} | 段落数：{{ paragraphCount }}</p>
          <p>当前格式：行高{{ editorSettings.lineHeight }}x | 字号{{ editorSettings.fontSize }}px</p>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showPreview = false">取消</el-button>
          <el-button type="primary" @click="publishChapter" :loading="isSaving">
            确认发布
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.author-write-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.write-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.write-header h2 {
  margin: 0;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

/* 新增：格式设置下拉菜单 */
.format-settings-dropdown {
  padding: 5px;
}

.format-setting-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.setting-label {
  width: 80px;
  font-size: 13px;
  color: #606266;
  flex-shrink: 0;
}

.indent-setting {
  margin-left: 20px;
  padding-left: 10px;
  border-left: 1px solid #e8e8e8;
}

.format-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #e8e8e8;
}

/* 书籍选择区域 */
.book-section {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 30px;
}

.book-selector {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.last-chapter-info {
  background: white;
  padding: 15px;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.last-chapter-info h4 {
  margin: 0 0 10px 0;
  color: #333;
}

/* 新书创建表单 */
.book-form {
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  margin-bottom: 30px;
}

.cover-upload {
  margin-top: 10px;
}

.upload-label {
  display: inline-block;
  cursor: pointer;
}

.upload-placeholder {
  width: 200px;
  height: 300px;
  border: 2px dashed #dcdfe6;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #8c939d;
  font-size: 14px;
  transition: border-color 0.3s;
}

.upload-placeholder:hover {
  border-color: #409eff;
}

.cover-preview {
  width: 200px;
  height: 300px;
  object-fit: cover;
  border-radius: 6px;
}

/* 章节创作区域 */
.chapter-write-area {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  overflow: hidden;
}

.chapter-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  background: #fafafa;
  position: relative;
}

.chapter-title-input {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 10px;
}

.chapter-number {
  font-size: 18px;
  color: #666;
  font-weight: bold;
  white-space: nowrap;
}

/* 新增：格式信息展示 */
.format-info {
  font-size: 13px;
  color: #666;
  margin-bottom: 5px;
}

.format-info span {
  margin-right: 15px;
}

.save-info {
  font-size: 12px;
  color: #999;
}

/* 编辑器容器 */
.editor-container {
  padding: 0;
}

/* 新增：编辑器工具栏 */
.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stats-info {
  font-size: 13px;
  color: #666;
}

/* 编辑器包装器 */
.editor-wrapper {
  position: relative;
  min-height: 500px;
}

.chapter-editor {
  font-family: 'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
  border: none;
  width: 100%;
  padding: 30px;
  min-height: 500px;
}

.chapter-editor:focus {
  outline: none;
  box-shadow: none;
}

/* 新增：格式示例 */
.format-example {
  position: absolute;
  top: 30px;
  left: 30px;
  right: 30px;
  pointer-events: none;
  color: #999;
  z-index: -1;
}

.example-title {
  font-size: 14px;
  margin-bottom: 10px;
  color: #aaa;
}

.example-text p {
  margin: 0 0 1em 0;
}

/* 编辑器工具区 */
.editor-tools {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  border-top: 1px solid #eee;
  background: #fafafa;
}

.word-count {
  font-size: 14px;
  color: #666;
}

.auto-save-status {
  font-size: 14px;
  color: #67c23a;
}

.auto-save-status.saving {
  color: #e6a23c;
}

/* 预览对话框 */
.preview-content {
  padding: 20px;
}

.preview-content h2 {
  text-align: center;
  margin-bottom: 40px;
  color: #333;
  font-size: 24px;
}

.preview-text {
  font-family: 'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
  margin-bottom: 30px;
  white-space: pre-wrap;
}

.preview-stats {
  text-align: right;
  color: #666;
  font-size: 13px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.preview-stats p {
  margin: 5px 0;
}

/* 深度样式覆盖 */
:deep(.el-textarea__inner) {
  border: none;
  resize: vertical;
  line-height: inherit;
  font-size: inherit;
  text-align: inherit;
  background: transparent;
  font-family: inherit;
}

:deep(.el-textarea__inner):focus {
  box-shadow: none;
  border: none;
}

:deep(.el-select-dropdown__item) {
  height: auto;
  padding: 10px;
}

:deep(.el-form-item__label) {
  font-weight: bold;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .write-header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }

  .chapter-title-input {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .editor-toolbar {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .toolbar-right {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>