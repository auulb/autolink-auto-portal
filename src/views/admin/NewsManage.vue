<template>
  <div class="manage">
    <div class="page-head">
      <div>
        <h1>资讯管理</h1>
        <p>管理官网新闻、行业动态与技术文章的发布内容</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新增资讯</el-button>
    </div>

    <div class="card table-card">
      <div class="toolbar">
        <el-input v-model="keyword" placeholder="搜索标题" clearable style="width: 260px">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select v-model="category" placeholder="全部分类" clearable style="width: 160px">
          <el-option label="公司新闻" value="company" />
          <el-option label="行业动态" value="industry" />
          <el-option label="技术文章" value="tech" />
        </el-select>
        <span class="count">共 {{ filtered.length }} 条</span>
      </div>

      <el-table :data="filtered" stripe style="width: 100%">
        <el-table-column prop="title" label="标题" min-width="280" show-overflow-tooltip />
        <el-table-column label="分类" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="newsTag(row.category)">{{ newsLabel(row.category) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="发布日期" width="120" sortable />
        <el-table-column prop="views" label="阅读量" width="100" sortable />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" :icon="Delete" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editing ? '编辑资讯' : '新增资讯'" width="640px" top="4vh" destroy-on-close>
      <el-form :model="form" label-width="80px" class="news-form">
        <el-form-item label="标题" required><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category" style="width: 100%">
            <el-option label="公司新闻" value="company" />
            <el-option label="行业动态" value="industry" />
            <el-option label="技术文章" value="tech" />
          </el-select>
        </el-form-item>
        <el-form-item label="摘要"><el-input v-model="form.summary" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="正文"><el-input v-model="form.content" type="textarea" :rows="6" /></el-form-item>
        <el-form-item label="主题色"><el-color-picker v-model="form.color" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePortalStore } from '@/stores'
import type { NewsCategory, NewsItem } from '@/types'
import { NEWS_LABEL } from '@/types'

const store = usePortalStore()
const keyword = ref('')
const category = ref('')
const dialogVisible = ref(false)
const editing = ref(false)

interface FormShape {
  id: string
  title: string
  category: NewsCategory
  summary: string
  content: string
  color: string
}

function blankForm(): FormShape {
  return { id: '', title: '', category: 'company', summary: '', content: '', color: '#1d6fe0' }
}
const form = reactive<FormShape>(blankForm())

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return store.sortedNews.filter((n) => {
    const matchKw = !kw || n.title.toLowerCase().includes(kw)
    const matchCat = !category.value || n.category === category.value
    return matchKw && matchCat
  })
})

function openCreate() {
  editing.value = false
  Object.assign(form, blankForm())
  dialogVisible.value = true
}

function openEdit(row: NewsItem) {
  editing.value = true
  Object.assign(form, {
    id: row.id, title: row.title, category: row.category,
    summary: row.summary, content: row.content, color: row.color,
  })
  dialogVisible.value = true
}

function submit() {
  if (!form.title.trim()) {
    ElMessage.warning('请填写资讯标题')
    return
  }
  const existing = store.newsById(form.id)
  const payload: NewsItem = {
    id: form.id || `N-${Date.now().toString().slice(-6)}`,
    title: form.title.trim(),
    category: form.category,
    summary: form.summary.trim() || form.title.trim(),
    content: form.content.trim() || form.summary.trim(),
    color: form.color,
    views: existing?.views ?? 0,
    createdAt: existing?.createdAt ?? new Date().toISOString().slice(0, 10),
  }
  store.saveNews(payload)
  dialogVisible.value = false
  ElMessage.success(editing.value ? '资讯已更新' : '资讯已发布')
}

async function remove(row: NewsItem) {
  try {
    await ElMessageBox.confirm(`确定删除「${row.title}」？`, '删除确认', { type: 'warning' })
    store.deleteNews(row.id)
    ElMessage.success('已删除')
  } catch { /* cancelled */ }
}

const newsLabel = (key: string) => NEWS_LABEL[key] || '资讯'
const newsTag = (key: string) => (key === 'company' ? 'primary' : key === 'tech' ? 'success' : 'warning')
</script>

<style scoped>
.page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.page-head h1 { font-size: 24px; margin: 0 0 4px; }
.page-head p { color: var(--muted); margin: 0; font-size: 13px; }
.table-card { padding: 18px; }
.toolbar { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; flex-wrap: wrap; }
.count { color: var(--muted); font-size: 12px; margin-left: auto; }
.news-form { max-height: 62vh; overflow-y: auto; padding-right: 6px; }
@media (max-width: 700px) { .page-head { flex-direction: column; align-items: flex-start; gap: 12px; } }
</style>
