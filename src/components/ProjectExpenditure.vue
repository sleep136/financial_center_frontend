<template>
  <div class="project-expenditure-container">
    <!-- 标题卡片 -->
    <el-card shadow="hover" class="header-card">
      <div class="header-box">
        <div class="title">项目支出范围管理</div>
      </div>
    </el-card>

    <!-- 操作区域 -->
    <el-card shadow="hover" class="operation-card">
      <el-tabs v-model="activeTab" type="border-card">
        <!-- Excel 导入 -->
        <el-tab-pane label="Excel 导入" name="import">
          <div class="import-section">
            <el-alert
              title="导入说明"
              type="info"
              :closable="false"
              show-icon
              class="mb-4"
            >
              <template #default>
                <div>
                  <p>请上传 Excel 文件（.xlsx 或 .xls 格式），文件需包含以下列：</p>
                  <ul>
                    <li>实施部门</li>
                    <li>财务编号</li>
                    <li>项目类型</li>
                    <li>项目名称</li>
                    <li>开支说明</li>
                  </ul>
                </div>
              </template>
            </el-alert>

            <el-upload
              ref="uploadRef"
              class="upload-demo"
              drag
              :auto-upload="false"
              :on-change="handleFileChange"
              :on-remove="handleFileRemove"
              :limit="1"
              accept=".xlsx,.xls"
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">
                将文件拖到此处，或<em>点击上传</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  仅支持 xlsx/xls 文件
                </div>
              </template>
            </el-upload>

            <el-button
              type="primary"
              @click="handleImport"
              :loading="importLoading"
              :disabled="!selectedFile"
              class="mt-4"
            >
              {{ importLoading ? '导入中...' : '开始导入' }}
            </el-button>
          </div>
        </el-tab-pane>

        <!-- 数据查询 -->
        <el-tab-pane label="数据查询" name="query">
          <div class="query-section">
            <div class="query-box">
              <el-input
                v-model="queryKeyword"
                placeholder="输入财务编号（项目编号）进行模糊查询"
                clearable
                @keyup.enter="handleQuery"
                style="width: 400px"
              >
                <template #prefix>
                  <el-icon><search /></el-icon>
                </template>
              </el-input>
              <el-button type="primary" @click="handleQuery" :loading="queryLoading">
                查询
              </el-button>
              <el-button @click="handleReset">
                重置
              </el-button>
            </div>

            <!-- 查询结果统计 -->
            <div class="result-stats" v-if="queryResult.length > 0">
              <el-tag type="success">共找到 {{ queryResult.length }} 条记录</el-tag>
            </div>

            <!-- 数据表格 -->
            <el-table
              :data="queryResult"
              border
              style="width: 100%"
              v-loading="queryLoading"
              height="500"
            >
              <el-table-column prop="department" label="实施部门" min-width="180" show-overflow-tooltip />
              <el-table-column prop="financial_code" label="财务编号" width="140" />
              <el-table-column prop="project_type" label="项目类型" width="100" align="center" />
              <el-table-column prop="project_name" label="项目名称" min-width="250" show-overflow-tooltip />
              <el-table-column prop="expenditure_desc" label="开支说明" min-width="400" show-overflow-tooltip />
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, Search } from '@element-plus/icons-vue'
import type { UploadFile, UploadInstance } from 'element-plus'
import {
  importProjectExpenditureApi,
  queryProjectExpenditureApi,
  type ProjectExpenditureItem
} from '@/api/projectExpenditure'

// Tab 切换
const activeTab = ref('import')

// 导入相关
const uploadRef = ref<UploadInstance>()
const selectedFile = ref<File | null>(null)
const importLoading = ref(false)

// 查询相关
const queryKeyword = ref('')
const queryLoading = ref(false)
const queryResult = ref<ProjectExpenditureItem[]>([])

// 文件选择回调
function handleFileChange(file: UploadFile) {
  selectedFile.value = file.raw || null
}

// 文件移除回调
function handleFileRemove() {
  selectedFile.value = null
}

// 处理导入
async function handleImport() {
  if (!selectedFile.value) {
    ElMessage.warning('请先选择文件')
    return
  }

  importLoading.value = true
  try {
    const res = await importProjectExpenditureApi(selectedFile.value)
    ElMessage.success(res.msg || `成功导入 ${res.count} 条记录`)
    
    // 清空上传文件
    uploadRef.value?.clearFiles()
    selectedFile.value = null
    
    // 切换到查询 tab 并自动查询全部数据
    activeTab.value = 'query'
    queryKeyword.value = ''
    await handleQuery()
  } catch (error: any) {
    console.error('导入失败:', error)
    ElMessage.error(error?.detail || error?.msg || '导入失败')
  } finally {
    importLoading.value = false
  }
}

// 处理查询
async function handleQuery() {
  queryLoading.value = true
  try {
    const res = await queryProjectExpenditureApi(queryKeyword.value)
    queryResult.value = res.data || []
    
    if (queryResult.value.length === 0) {
      ElMessage.info('未找到相关数据')
    }
  } catch (error: any) {
    console.error('查询失败:', error)
    ElMessage.error(error?.detail || error?.msg || '查询失败')
    queryResult.value = []
  } finally {
    queryLoading.value = false
  }
}

// 重置查询
function handleReset() {
  queryKeyword.value = ''
  queryResult.value = []
}
</script>

<style scoped>
.project-expenditure-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.header-card {
  margin-bottom: 20px;
}

.header-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.operation-card {
  margin-bottom: 20px;
}

.import-section {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}

.upload-demo {
  width: 100%;
  max-width: 500px;
}

.query-section {
  padding: 20px;
}

.query-box {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  align-items: center;
}

.result-stats {
  margin-bottom: 16px;
}
</style>
