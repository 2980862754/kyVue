<template>
  <div class="page">
    <div class="page-left">
      <!-- <div class="page-left-top">
        <Select v-model="departmentSearch" clearable filterable @on-change="changge" placeholder="搜索部门">
          <Option v-for="(item, index) in department_list" :value="item.id" :label="item.name" :key="index">
          </Option>
        </Select>
      </div> -->
      <div class="page-data-bodys">
        <Spin size="large" fix :show="treeloding"></Spin>
        <TreeComponent :loading="true" :data="data" style="overflow-y: auto;width: 100%;height: 90%;"
          @toggle-expand="handleToggleExpand" @add-node="handleAddNode" @edit-node="handleEditNode"
          @delete-node="handleDeleteNode" @select-node="handleSelectNode"></TreeComponent>
      </div>
    </div>
    <div class="page-right" ref="bodyBase">
      <Tabs value="name1">
        <TabPane label="程序管理" name="name1" style="overflow: auto;">
          <div class="header-hd">
            <div class="Seach-Line">
              <div class="filter">
                <label for="">创建人：</label>
                <Input size="small" v-model="seachInput.username"></Input>
              </div>
              <div class="filterTime">
                <label for="">创建日期：</label>
                <DatePicker size="small" id="日期" type="datetimerange" :value="DateRg" confirm transfer placeholder=""
                  format="yyyy-MM-dd HH:mm" @on-change="selectime"></DatePicker>
              </div>
              <div class="filter" style="width: 80px;">
                <Button type="primary" icon="ios-search" @click="search()">查询</Button>
              </div>
              <div class="filter" style="width: 80px;">
                <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
              </div>
              <div class="filter" style="width: 80px;">
                <Button type="warning" icon="ios-compare" @click=" compare()">对比</Button>
              </div>
            </div>
          </div>
          <Table size="small" :height="tableHeight" :loading="tableloading" @on-current-change="handleRowChange"
            @on-selection-change="handleSelectRow" :data="tableData" row-key="id" :columns="tableColumns"
            class="tableClass">
            <template #action="{ row, index }">
              <Button :disabled="(!row.approval_status == 1 || !row.approval_status == 3) || row.approval_status == 2"
                type="primary" size="small" style="margin-right: 5px" @click="preview(row)">预览</Button>
              <Button :disabled="(!row.approval_status == 1 || !row.approval_status == 3) || row.approval_status == 2"
                type="primary" size="small" style="margin-right: 5px" @click="details(row)">程序</Button>
              <Button :disabled="(!row.approval_status == 1 || !row.approval_status == 3) || row.approval_status == 2"
                type="primary" size="small" style="margin-right: 5px" @click="edit(row)">编辑</Button>
              <Button :disabled="(!row.approval_status == 1 || !row.approval_status == 3) || row.approval_status == 2"
                type="primary" size="small" style="margin-right: 5px" @click="programupload(row)">下发</Button>
              <Button :disabled="(!row.approval_status == 1 || !row.approval_status == 3) || row.approval_status == 2"
                type="primary" size="small" style="margin-right: 5px" @click="download(row)">下载</Button>
              <Button :disabled="row.approval_status != 1 && row.approval_status != 2 && row.approval_status != 3"
                type="error" size="small" style="margin-right: 5px" @click="removes(row)">删除</Button>
              <!-- <Button type="primary" size="small" style="margin-right: 5px" @click="compare(row)">对比</Button> -->
              <!-- <Button v-if="isRootRow(row)" type="error" size="small" @click="changeProgram(row)">
                换产
              </Button> -->
            </template>
          </Table>
          <div class="page_fy " ref="pagePaging">
            <div class="pages">
              <Page :total="total" :current="page" @on-change="changePage1" show-elevator show-sizer show-total
                @on-page-size-change="handlePageSize1" :page-size-opts="[5, 10, 20, 30, 40, 100]"></Page>
            </div>
          </div>
        </TabPane>

        <TabPane label="操作记录" name="name3">
          <div class="header-hd">
            <div class="Seach-Line">
              <div class="filter">
                <label for="">操作人：</label>
                <Input size="small" v-model="seachInput.username"></Input>
              </div>
              <div class="filterTime">
                <label for="">创建日期：</label>
                <DatePicker size="small" id="日期" type="datetimerange" :value="DateRg" confirm transfer placeholder=""
                  format="yyyy-MM-dd HH:mm" @on-change="selectime"></DatePicker>
              </div>
              <div class="filter">
                <label for="">类型：</label>
                <Select v-model="modalselect" @on-change="chang" placeholder="请选择类型" style="width:140px">
                  <Option v-for="item in cityList" :value="item" :key="item.value">{{ item.label }}</Option>
                </Select>
              </div>
              <div class="filter" style="width: 80px;">
                <Button type="primary" icon="ios-search" @click="recordsearch()">查询</Button>
              </div>
              <!-- <div class="filter" style="width: 80px;">
                <Button type="success" icon="md-add-circle" @click="Add()">导出</Button>
              </div> -->
            </div>
          </div>
          <Table size="small" :height="tableHeight" :loading="recordtableloading"
            @on-current-change="recordhandleRowChange" @on-selection-change="recordhandleSelectRow" highlight-row
            :data="recordtableData" :columns="recordtableColumns" class="tableClass">
            <template #action="{ row, index }">
              <!-- <Button type="primary" size="small" style="margin-right: 5px" @click="">预览</Button>
                <Button type="primary" size="small" style="margin-right: 5px" @click="">详情</Button> -->
            </template>
          </Table>
          <div class="page_fy ">
            <div class="pages">
              <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
                @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
            </div>
          </div>
        </TabPane>
      </Tabs>
    </div>
    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="700">
      <div class="modal-body">
        <div class="modal-body-left">
          <div class="upload" @click="unloadfile">
            <img class="Unloadimg-Input" src="img/shangchuan.png" v-if="selectedFileName === ''" />
            <span v-if="selectedFileName !== ''">{{ selectedFileName }}</span>
          </div>
          <div
            style="width: 150px; height:100px; display: flex; justify-content: center; align-items: flex-start; margin-top: 10px;">
            <Button type="success" @click="removefile">重新上传</Button>
          </div>
        </div>

        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序名称：</label>
              <Input size="small" v-model="formData.programName"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序版本：</label>
              <Input size="small" v-model="formData.version"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序备注：</label>
              <Input size="small" v-model="formData.remark"></Input>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <Button type="primary" v-if="modal_title == '程序新增'" :loading="add_button" @click="modal_add">添加</Button>
        <Button type="primary" v-if="modal_title == '上传子程序'" :loading="add_button" @click="modal_add">保存</Button>
      </template>
    </Modal>
    <Modal v-model="modaledite" :title="modaledite_title" :width="700">
      <div class="modal-body">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序名称：</label>
              <Input size="small" v-model="formData.programName"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序版本：</label>
              <Input size="small" v-model="formData.version"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序备注：</label>
              <Input size="small" v-model="formData.remark"></Input>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modaledite = false">取消</Button>
        <Button type="primary" v-if="modaledite_title == '信息编辑'" :loading="edite_button"
          @click="modal_edite">保存</Button>
        <Button type="primary" v-if="modaledite_title == '程序更新'" :loading="edite_button" @click="modal_add">保存</Button>
      </template>
    </Modal>
    <Modal v-model="modal2" :title="modal_title2" :loading="loading" :width="330">
      <div class="modal-body" style="height: 150px;">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门名称：</label>
              <Input size="small" v-model="addpartment.name"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门编码：</label>
              <Input size="small" v-model="addpartment.code" placeholder=""></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">部门描述：</label>
              <Input size="small" v-model="addpartment.remok" placeholder=""></Input>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modal2 = false">取消</Button>
        <Button type="primary" v-if="modal_title2 == '添加部门'" :loading="add_button2" @click="adddepartment">添加</Button>
        <Button type="primary" v-if="modal_title2 == '修改部门'" :loading="add_button2" @click="modifyepartment">保存</Button>
      </template>
    </Modal>
    <Modal v-model="previewModalVisible" :title="previewModalTitle" :loading="previewModalLoading" :width="1000">
      <div class="modal-body" style=" height:500px ;">
        <textarea style="width: 100%; height:100% ;" v-model="previewCodeData" rows="10" cols="50"
          @input="adjustTextareaHeight"></textarea>
      </div>
      <template #footer>
        <Button @click="previewModalVisible = false">关闭</Button>
      </template>
    </Modal>
    <Modal v-model="detailsModalVisible" :title="detailsModalTitle" :loading="detailsModalLoading" :width="330">
      <div class="modal-body" style="height: 150px;">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门名称：</label>
              <Input size="small" v-model="detailsCodeData.name"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门编码：</label>
              <Input size="small" v-model="detailsCodeData.code" placeholder=""></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">部门描述：</label>
              <Input size="small" v-model="detailsCodeData.remok" placeholder=""></Input>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="detailsModalVisible = false">关闭</Button>
        <Button type="primary" v-if="detailsModalTitle == '修改信息'" :loading="detailsModalLoading"
          @click="modal_save">保存</Button>
      </template>
    </Modal>
    <Modal v-model="compareModalVisible" :title="compareModalTitle" :loading="compareModalLoading" :width="1200">

      <div style="width: 100%; height: 700px;">
        <div style="display: flex;">
          <a-card :title="downSelectLeftInfo.value" style="width:100%">
            <template #extra>
              <Select v-model="downSelectLeftInfo.value" style="width:150px" @on-change="handleLeftSelectChange">
                <Option value="服务器" key="服务器">服务器</Option>
                <Option value="机床" key="机床">机床</Option>
              </Select>
            </template>
            <!-- 左边下拉列表 -->
            <div class="page-left" style="width: 100%; max-height: 300px;overflow-y: auto;">
              <div class="page-data-bodys" style="float: left; width: 50%;">
                <Spin size="large" fix :show="treelodingA"></Spin>
                <TreeComponent :loading="true" :data="TreedataA" style="width: 100%;height: 100%;"
                  @toggle-expand="programAhandleToggleExpand" @select-node="handleSelectNodeA"></TreeComponent>
              </div>
              <div class="page-data-bodys" style="float: right; width: 50%;">
                <Table @on-current-change="handleRowChangeA" @on-selection-change="handleSelectRow" highlight-row
                  :data="dataA" row-key="id" :columns="dataAtableColumns"></Table>
              </div>
            </div>
          </a-card>
          <a-card :title="downSelectRightInfo.value" style="width:100%;margin-left: 50px;">
            <template #extra>
              <Select v-model="downSelectRightInfo.value" style="width:150px" @on-change="handleRightSelectChange">
                <Option value="服务器" key="服务器">服务器</Option>
                <Option value="机床" key="机床">机床</Option>
              </Select>
            </template>
            <!-- 右边下拉列表 -->
            <div class="page-left" style="width: 100%; max-height: 300px;overflow-y: auto; ">
              <div class="page-data-bodys" style="float: left; width: 50%;">
                <Spin size="large" fix :show="treelodingB"></Spin>
                <TreeComponent :loading="true" :data="TreedataB" style="width: 100%;height: 100%;"
                  @toggle-expand="programAhandleToggleExpand" @select-node="handleSelectNodeB"></TreeComponent>
              </div>
              <div class="page-data-bodys" style="float: right; width: 50%;">
                <Table @on-current-change="handleRowChangeB" @on-selection-change="handleSelectRow" highlight-row
                  :data="dataB" row-key="id" :columns="dataBtableColumns"></Table>
              </div>
            </div>
          </a-card>
        </div>
        <!-- 对比结果显示区域 -->
        <div style="width: 100%; margin-top: 20px; height: 80%; overflow-y: auto;">
          <!-- 统计信息显示 -->
          <div v-if="previewLinesA.length > 0 || previewLinesB.length > 0" class="diff-stats">
            <div class="diff-stats-item">
              <span class="diff-stats-label">新增行数：</span>
              <span class="diff-stats-value added">{{ getDiffStatsFromLines(previewLinesA, previewLinesB).added
              }}</span>
            </div>
            <div class="diff-stats-item">
              <span class="diff-stats-label">删除行数：</span>
              <span class="diff-stats-value deleted">{{ getDiffStatsFromLines(previewLinesA, previewLinesB).deleted
              }}</span>
            </div>
            <div class="diff-stats-item">
              <span class="diff-stats-label">修改行数：</span>
              <span class="diff-stats-value changed">{{ getDiffStatsFromLines(previewLinesA, previewLinesB).changed
              }}</span>
            </div>
          </div>

          <div style="display: flex; gap: 20px; margin-top: 15px;">
            <div class="compare-panel" style="flex: 1; height: 450px; overflow-y: auto;">
              <div class="multiline-text">
                <table class="diff-table">
                  <tbody>
                    <tr v-for="(line, index) in previewLinesA" :key="'A' + index" :class="line.class">
                      <td class="line-number">
                        <span v-if="line.type === -1" class="line-marker">−</span>
                        <span v-else class="line-marker">&#8199;</span>
                        {{ line.lineNumber || index + 1 }}
                      </td>
                      <td class="line-content">{{ line.text }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div class="compare-panel" style="flex: 1; height: 450px; overflow-y: auto;">
              <div class="multiline-text">
                <table class="diff-table">
                  <tbody>
                    <tr v-for="(line, index) in previewLinesB" :key="'B' + index" :class="line.class">
                      <td class="line-number">
                        <span v-if="line.type === 1" class="line-marker">+</span>
                        <span v-else class="line-marker">&#8199;</span>
                        {{ line.lineNumber || index + 1 }}
                      </td>
                      <td class="line-content">{{ line.text }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="compareModalVisible = false">取消</Button>
        <Button type="primary" :loading="compareButtonLoading" @click="compareProgram">开始对比</Button>
      </template>
    </Modal>

    <Modal v-model="UploadModalVisible" :title="UploadModalTitle" :loading="uploadButtonLoading" :width="700">
      <div style="display: flex;  align-items: center;">
        <div style="width: 7px; height: 18px; background-color: var(--modal-header-bg-color);margin-right: 8px;"></div>
        <span style="color:black;">程序文件信息</span>
      </div>

      <div class="modal-body" style="width: 100%; height: 150px;">
        <div class="modal-body-left" style="width:100%;;">
          <div class="modal-body-left-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备目录：</label>
              <Input size="small" v-model="this.midname"></Input>
            </div>
            <div class="modal-body-left-line">
              <div class="modal-filter">
                <label for=""><i>*</i>程序号：</label>
                <Input size="small" v-model="formData.programName"></Input>
              </div>
            </div>
          </div>
          <div class="modal-body-left-line">
          </div>
          <div class="modal-body-left-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序文件：</label>
              <Input size="small" v-model="formData.name"></Input>
            </div>
            <div class="modal-body-left-line">
              <div class="modal-filter">
                <label for=""><i>*</i>子程序号：</label>
                <Select v-model="modalselect1" multiple collapse-tags @on-change="changges" placeholder="请选择类型"
                  style="width:140px">
                  <Option v-for="item in subdata" :value="item.value" :key="item.value">{{ item.label }}</Option>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style="display: flex;  align-items: center;">
        <div style="width: 7px; height: 18px; background-color: var(--modal-header-bg-color);margin-right: 8px;"></div>
        <span style="color:black;">程序下发信息</span>
      </div>
      <div class="page-left" style="float: left; width: 100%;">
        <Spin size="large" fix :show="treeloding"></Spin>
        <TreeComponent :loading="true" :data="uploaddata" style="width: 100%;height: 100%;"
          @toggle-expand="UploadhandleToggleExpand" @select-node="UploadhandleSelectNode"></TreeComponent>
      </div>
      <template #footer>
        <Button @click="UploadModalVisible = false">取消</Button>
        <Button type="primary" :loading="uploadButtonLoading" @click="UploadPrograms">确定</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
import { resolveComponent } from 'vue'
import TreeComponent from '../../components/lmtreenobutton.vue';
import lmtreefiles from '../../components/lmtreefiles.vue';
import { DatasetComponent } from 'echarts/components';
import { diff_match_patch } from 'diff-match-patch';

export default {
  components: {
    TreeComponent,
    lmtreefiles,
  },
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: "img/shangchuan.png",
      modal: false,
      modalselect1: [],
      modalselect: false,
      modal2: false,
      modal_title: "",
      startTime: "",
      endTime: "",
      operateType: '',
      subassembly: [],
      modal_title2: "",
      modaledite: false,
      modaledite_title: "",
      add_button: false, //按钮防抖
      add_button2: false, //按钮防抖
      edite_button: false,
      treeloding: false,
      treelodingA: false,
      treelodingB: false,
      tableloading: false,
      recordtableloading: false,
      previewModalVisible: false, // 预览模态框显示状态
      previewModalTitle: '程序预览', // 预览模态框标题
      previewModalLoading: false, // 预览模态框加载状态
      previewCodeData: '', // 用于存储要展示的数控代码数据
      detailsModalVisible: false,
      detailsModalTitle: '详情',
      detailsModalLoading: false,
      detailsCodeData: [],
      downSelectLeftInfo: {
        value: "服务器",
        name: "",
      },
      downSelectRightInfo: {
        value: "服务器",
        name: "",
      },
      operateTypeMap: {
        1: "上传文件信息",
        // 2: "上传文件到机床",
        3: "更新文件信息",
        4: "删除文件信息",
        // 5: "删除机床程序",
        // 6: "下载机床程序",
        7: "更新程序内容",
        8: "下载系统程序"
      },
      selectedCity: 'bj',
      cityList: [
        {
          value: '1',
          label: '上传文件信息'
        },
        // {
        //   value: '2',
        //   label: '上传文件到机床'
        // },
        {
          value: '3',
          label: '更新文件信息'
        },
        {
          value: '4',
          label: '删除文件信息'
        },
        // {
        //   value: '5',
        //   label: '删除机床程序'
        // },
        // {
        //   value: '6',
        //   label: '下载机床程序'
        // },
        {
          value: '7',
          label: '更新程序内容'
        },
        {
          value: '8',
          label: '下载系统程序'
        }
      ],
      modalselect: '',
      recordtableColumns: [
        {
          type: "index2",
          title: "序号",
          key: "xuhao",
          align: "center",
          render: (h, params) => {
            return h(
              "span",
              params.index + (this.page - 1) * this.pagesize + 1
            );
          },

        },
        {
          title: "程序名称",
          key: "programName",
          align: "center",
        },
        {
          title: "操作类型",
          key: "operateType",
          align: "center",

          render: (h, params) => {
            const operateType = params.row.operateType;
            return h('span', this.operateTypeMap[operateType] || "未知操作类型");
          }
        },
        {
          title: "操作人",
          key: "useName",
          align: "center",
        },
        {
          title: "操作时间",
          key: "operateTime",
          align: "center",
        },
      ],
      tableColumns: [
        // {
        //   type: "index2",
        //   title: "序号",
        //   key: "xuhao",
        //   align: "center",
        //   render: (h, params) => {
        //     return h(
        //       "span",
        //       params.index + (this.page - 1) * this.pagesize + 1
        //     );
        //   },
        // },
        {
          title: "程序号",
          key: "programName",
          align: "center",
          tree: true,
          width: 100,
        },
        {
          title: "文档名称",
          key: "fileName",
          align: "center",
          // width: 160,
          minWidth: 140,
        },
        {
          title: "版本",
          key: "version",
          align: "center",
          width: 160,
        },
        {
          title: "程序类型",
          key: "prorgamType",
          align: "center",
          width: 100,
          // width: 100,
        },
        {
          title: "备注",
          key: "remark",
          align: "center",
          width: 100,
        },
        // {
        //   title: "状态",
        //   key: "state",
        //   align: "center",
        // },
        {
          title: "审核状态",
          key: "approval_name",
          align: "center",
          minWidth: 180,
        },
        {
          title: "审批单号",
          key: "approval_number",
          align: "center",
          minWidth: 180,
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "center",
          minWidth: 160,
        },
        {
          title: "创建人员",
          key: "useName",
          align: "center",
          width: 180,
        },

        {
          title: "操作",
          slot: 'action',
          align: "center",
          width: 200,
          fixed: "right",
        },
      ],

      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      subdata: [],
      recordtableData: [],
      tablecheckRow: [], //多选框列表数据
      recordtablecheckRow: [], //多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行
      recordtableRow: [],
      formData: {
        file: "",
        programName: "",
        version: "",
        remark: "",
        machineLocationId: 0,
        mainid: 0,
        dncProgramInfoId: 0,
      },

      data: [],
      TreedataA: [],
      TreedataB: [],
      uploaddata: [],
      datamid: 0,
      midname: "",
      previewCodeDataA: '',
      previewCodeDataB: '',
      addpartment: {
        name: '',
        parentid: -1,
        is_first: 0,
        code: '',
        remok: '',
        id: 0,
        worknumber: '',
      },
      seachInput: {
        username: "", //用户名
      },
      dncProgramId: -1,
      machineid: -1,
      LocationId: -1,
      LocationIdA: -1,
      LocationIdB: -1,
      selectnode: {
        id: 0,
        name: '',
        parentname: '',
        code: null,
        remok: null,
      },
      department_list: [], //部门数据
      departmentSearch: 0, //部门搜索
      dataBtableColumns: [
        {
          title: "程序名",
          key: "programName",   // 依旧声明这个 key，方便后续取数据
          align: "center",
          tree: true,
          // 关键：自定义渲染内容
          render: (h, { row }) => {
            const text = row.programName || row.name || '--';
            return h('span', text);
          }
        },
        {
          title: "大小",
          key: "size",
          align: "center",
        },
      ],
      dataAtableColumns: [
        {
          title: "程序名",
          key: "programName",   // 依旧声明这个 key，方便后续取数据
          align: "center",
          tree: true,
          // 关键：自定义渲染内容
          render: (h, { row }) => {
            const text = row.programName || row.name;
            return h('span', text);
          }
        },
        {
          title: "大小",
          key: "size",
          align: "center",
        },
      ],
      dataA: [],
      dataB: [],
      previewLinesA: [], // 新增：存储带对比标记的A文本行
      previewLinesB: [], // 新增：存储带对比标记的B文本行
      number: 0,
      compareModalVisible: false, // 对比模态框显示状态
      compareModalTitle: '程序对比', // 对比模态框标题
      compareModalLoading: false, // 对比模态框加载状态
      compareFormData: {
        programA: '',
        programB: '',
        compareType: ''
      },
      UploadModalVisible: false,
      selectedFile: null,//选择的文件
      selectedFileName: '',//文件名
      UploadModalTitle: "程序文件下发",
      compareButtonLoading: false, // 对比按钮防抖
      uploadButtonLoading: false, // 对比按钮防抖
      tableHeight: 0,
    };
  },
  mounted() { },
  created() {
    // this.recordsearch();
    // this.search();
    this.departmentTree();
    this.GetDepartmentlist();
    this.uploadtmentTree();
    this.calculateTableHeight();
  },
  methods: {

    calculateTableHeight() {
      this.$nextTick(() => {
        // 获取DOM元素
        const bodyBase = this.$refs.bodyBase;
        const pagePaging = this.$refs.pagePaging;

        if (!bodyBase || !pagePaging) return;

        // 计算body_base的高度和内边距
        const bodyBaseHeight = bodyBase.offsetHeight;



        const bodyBaseStyle = window.getComputedStyle(bodyBase);
        const bodyBasePaddingTop = parseInt(bodyBaseStyle.paddingTop) || 0;
        const bodyBasePaddingBottom = parseInt(bodyBaseStyle.paddingBottom) || 0;

        // 计算分页区域的总高度（包含外边距）
        const pagePagingHeight = pagePaging.offsetHeight;  //分页高度
        const pagePagingStyle = window.getComputedStyle(pagePaging);
        const pagePagingMarginTop = parseInt(pagePagingStyle.marginTop) || 0;
        const pagePagingMarginBottom = parseInt(pagePagingStyle.marginBottom) || 0;
        const pagePagingTotalHeight = pagePagingHeight + pagePagingMarginTop + pagePagingMarginBottom;

        // 计算表格最终高度
        this.tableHeight = bodyBaseHeight -
          pagePagingTotalHeight -
          bodyBasePaddingTop -
          bodyBasePaddingBottom - 65;

        console.log(this.tableHeight, "计算出的高度");




        // 确保表格有最小高度
        if (this.tableHeight < 100) {
          this.tableHeight = 100;
        }
      });
    },
    changges(e) {
      this.subassembly = [];
      this.subassembly.push(this.dncProgramId);
      this.subassembly.push(...e);
      console.log(this.subassembly, "多选");
    },
    chang(e) {
      this.operateType = e.value;
    },
    handleClear() {

    },
    changeProgram(row) {

      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要一键换产？换产时会清除根目录下所有程序，上传此主程序和所有子程序</p>",
        loading: true,
        onOk: () => {
          var data = {
            dncProgramInfoId: row.id,
            mid: this.datamid
          };

          this.$axiosgher
            .get("iotDnc/v1/ChangeDnc/production_exchange", { params: data })
            .then((response) => {
              if (response.data.code === 1) {
                this.$Message.success("换产成功！");
                //this.search();
                this.tableRow = [];
              }
              else {
                alert(response.data.msg);
              }
            })
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });
        },

      });
    },
    isRootRow(row) {
      return row.prorgamType === null || row.prorgamType === "主程序";
    },
    //删除
    removes(row) {
      ////console.log(row);

      this.$axiosgher
        .post("iotDnc/v1/DncUpload/ProcedureDeleteButton", {})
        .then((response) => {

          this.$Modal.confirm({
            title: "提示",
            content: "<p>您确认要删除这条数据吗？</p>",
            loading: true,
            onOk: () => {
              var data = {
                dncProgramInfoId: row.id,
              };

              this.$axiosgher
                .get("iotDnc/v1/DncDelete/db_program_info/delete", { params: data })
                .then((response) => {
                  if (response.data.code === 1) {
                    this.$Message.success("删除成功！");
                    this.search();
                    this.tableRow = [];
                  }
                  else
                    alert(response.data.msg);
                })
                .catch((error) => { })
                .finally(() => {
                  this.$Modal.remove();
                });
            },

          });
        })
        .catch((error) => { })
        .finally(() => {

        });


    },
    getRealUrl(url) {
      const config = window.url || {};
      const isDevelopment = process.env.NODE_ENV === 'development';
      const baseURL = isDevelopment ? config.gherdev : config.gherpro;
      const modifiedUrl = url.replace(config.minio, baseURL);
      ////console.log("modifiedUrl", modifiedUrl);
      return modifiedUrl;
    },
    //预览
    preview(row) {

      this.$axiosgher
        .post("iotDnc/v1/DncUpload/ProcedurePreviewButton", {})
        .then((response) => {

          var data = {
            dncProgramInfoId: row.id,
          };
          ////console.log(row, "预览数据11");
          this.$axiosgher
            .get("iotDnc/v1/DncDownload/db_program_file/download", { params: data })
            .then((response) => {
              ////console.log(response.data, "预览数据22");
              if (response.data.code === 1) {
                // 判断 response.data.data 是否为链接
                if (typeof response.data.data === "string" && response.data.data.startsWith("http")) {
                  // 使用 axios 加载链接内容

                  return this.$axiosgher.get(this.getRealUrl(response.data.data))
                    .then((linkResponse) => {
                      // 将加载的内容赋值给 this.previewCodeData

                      this.previewCodeData = linkResponse.data;
                      this.previewModalVisible = true;
                    });
                } else {
                  // 如果不是链接，直接赋值
                  this.previewCodeData = JSON.stringify(response.data.data);
                  this.previewModalVisible = true;
                }
              }
            })
            .catch((error) => { })
            .finally(() => {
              this.treeloding = false;
            });
        })
        .catch((error) => { })
        .finally(() => {

        });



    },


    //上传子程序
    details(row) {

      this.$axiosgher
        .post("iotDnc/v1/DncUpload/ProcedureButton", {})
        .then((response) => {


          this.formData.mainid = row.id;
          this.modal = true;
          this.modal_title = "上传子程序";
        })
        .catch((error) => { })
        .finally(() => {

        });

    },
    //对比
    compare(row) {

      this.$axiosgher
        .post("iotDnc/v1/DncUpload/ProcedurecontrastButton", {})
        .then((response) => {
          this.initialize();
          this.departmentTreeA();
          this.departmentTreeB();
          this.compareModalVisible = true;
        })
        .catch((error) => { })
        .finally(() => {

        });
    },

    // 编辑
    edit(row) {

      this.$axiosgher
        .post("iotDnc/v1/DncUpload/ProcedureEditeButton", {})
        .then((response) => {


          this.formData.programName = row.programName,
            this.formData.version = row.version,
            this.formData.remark = row.remark,
            this.formData.dncProgramInfoId = row.id,
            this.modaledite_title = '信息编辑'; // 显式设置标题为 '修改信息'
          this.modaledite = true;
        })
        .catch((error) => { })
        .finally(() => {

        });


      // //console.log(row, "edit");

    },

    // 下发
    programupload(row) {

      this.$axiosgher
        .post("iotDnc/v1/DncUpload/IssueButton", {})
        .then((response) => {

          this.subassembly = [];
          this.subassembly.push(row.id);
          this.dncProgramId = row.id;
          this.formData.programName = row.programName;
          this.formData.name = row.mappingName;
          var data = {
            LocationId: this.LocationId,
            ProgramId: row.id,
          };
          this.$axiosgher
            .post("iotDnc/v1/DncFileInfo/db_sub_info/get",
              data
            )
            .then((response) => {
              // 转换数据结构
              this.subdata = response.data.data.map(item => ({
                value: item.id.toString(),  // 确保 value 是字符串类型（与原始数据格式一致）
                label: item.programName  // 假设子程序名称字段是 subProgramName，按实际字段名修改
              }));
              // //console.log(response.data.data, "原始数据");
              // //console.log(this.subdata, "子程序");
              this.UploadModalTitle = '程序下发';
              this.UploadModalVisible = true;
            })
            .catch((error) => { })
            .finally(() => {
              this.add_button2 = false;
            });

        })
        .catch((error) => { })
        .finally(() => {

        });




    },

    //下载
    download(row) {

      this.$axiosgher
        .post("iotDnc/v1/DncUpload/ProcedureDownButton", {})
        .then((response) => {

          var data = {
            dncProgramInfoId: row.id,
          };
          //  //console.log(row, "预览数据33");
          this.$axiosgher
            .get("iotDnc/v1/DncDownload/db_program_file/download", { params: data })
            .then((response) => {
              //  //console.log(response.data, "预览数据44");
              if (response.data.code === 1) {
                if (typeof response.data.data === "string" && response.data.data.startsWith("http")) {
                  this.$axiosgher.get(this.getRealUrl(response.data.data), { responseType: 'blob' })
                    .then((linkResponse) => {
                      const blob = new Blob([linkResponse.data]);
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = row.fileName;
                      a.click();
                      window.URL.revokeObjectURL(url);
                    });
                }
              }
            })
            .catch((error) => {
              // //console.error('下载出错:', error);
            })
            .finally(() => {
              this.treeloding = false;
            });
        })
        .catch((error) => { })
        .finally(() => {

        });




    },

    changge(value) {
      // //console.log(value);

      this.departmentSearch = value;
      // //console.log(this.departmentSearch);

      this.departmentTree();

    },
    GetDepartmentlist() {
      this.$axios
        .get("api/User/GetDepartmentlist", {})
        .then((response) => {
          if (response.data.ret === 1) {
            this.department_list = response.data.data;
          }
        })
        .catch((error) => { })
        .finally(() => {
        });
    },
    onchange() {

    },
    // 处理节点展开/收起事件
    handleToggleExpand(node) {
      // //console.log('节点展开/收起:', node);
    },
    // 处理节点展开/收起事件
    programAhandleToggleExpand(node) {
      // //console.log('节点展开/收起:', node);
    },
    // 处理节点展开/收起事件
    UploadhandleToggleExpand(node) {
      // //console.log('节点展开/收起:', node);
    },
    programBhandleToggleExpand(node) {
      // //console.log('节点展开/收起:', node);
    },
    programhandleToggleExpand(node) {
      // //console.log('节点展开/收起:', node);
    },
    // 处理添加节点事件
    handleAddNode(node) {

      this.modal2 = true;

      this.modal_title2 = '添加部门';
      this.addpartment = {
        name: '',
        parentid: -1,
        is_first: 0,
        code: '',
        remok: '',
        id: 0
      }
      this.addpartment.parentid = node.id;
    },
    // 处理编辑节点事件
    handleEditNode(node) {

      // //console.log(node);
      this.addpartment.id = node.id;
      this.addpartment.code = node.code;
      this.addpartment.remok = node.remok;
      this.addpartment.name = node.name;
      this.modal2 = true;
      this.modal_title2 = '修改部门';
    },
    // 处理删除节点事件
    handleDeleteNode(node) {
      // //console.log('删除', node);

      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条部门数据吗？</p>",
        loading: true,
        onOk: () => {
          var data = {
            id: node.id,
          };

          this.$axios
            .post("api/User/DeleteDepartment", data)
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.departmentTree();
              }
            })
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });
        },
      });
    },
    // 处理选中节点事件
    handleSelectNode(node) {
      // //console.log('选中节点:', node);
      this.selectnode = node;
      this.LocationId = node.id;
      this.machineLocationId = node.id;
      var data = {
        LocationId: node.id,
      };
      //  //console.log('选中节点1:', node.id);
      this.$axiosgher
        .post("iotDnc/v1/DncFileInfo/db_main_info/get",
          data
        )
        .then((response) => {
          //   //console.log(JSON.stringify(response.data.data.data), "数据源");
          this.tableData = response.data.data.data;
          this.total = response.data.data.total;
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button2 = false;
        });
    },
    handleSelectNodeA(node) {
      if (this.downSelectLeftInfo.value === `机床`) {
        this.LocationIdA = node.id;
        var midval = Math.abs(node.key);
        this.LocationId = midval;
        var data = {
          mid: midval,
        };
        this.$axiosgher
          .get("iotDnc/v1/DncFileInfo/db_program_cnc/get",
            { params: data }
          )
          .then((response) => {
            //console.log(JSON.stringify(response.data.data), "数据源B");
            this.dataA = response.data.data;
          })
          .catch((error) => {
            this.treelodingA = false;
          })
          .finally(() => {
            this.treelodingA = false;
          });

      } else {

        // //console.log('选中节点A:', node);
        this.LocationIdA = node.id;
        var data = {
          LocationId: node.id,
        };
        //  //console.log('选中节点A:', node.id);
        this.$axiosgher
          .post("iotDnc/v1/DncFileInfo/db_main_info/get",
            data
          )
          .then((response) => {
            //  //console.log(JSON.stringify(response.data.data.data), "数据源A");
            this.dataA = response.data.data.data;
          })
          .catch((error) => {
            this.treelodingA = false;
          })
          .finally(() => {
            this.treelodingA = false;
          });
      }
    },

    handleSelectNodeB(node) {

      if (this.downSelectRightInfo.value === `服务器`) {
        //  //console.log('选中节点B:', node);
        this.LocationIdB = node.id;
        var data = {
          LocationId: node.id,
        };
        // //console.log('选中节点B:', node.id);
        this.$axiosgher
          .post("iotDnc/v1/DncFileInfo/db_main_info/get",
            data
          )
          .then((response) => {
            //   //console.log(JSON.stringify(response.data.data.data), "数据源B");
            this.dataB = response.data.data.data;
          })
          .catch((error) => {
            this.treelodingB = false;
          })
          .finally(() => {
            this.treelodingB = false;
          });
      }
      else {
        this.LocationIdB = node.id;
        var midval = Math.abs(node.key);
        this.LocationId = midval;
        var data = {
          mid: midval,
        };
        this.$axiosgher
          .get("iotDnc/v1/DncFileInfo/db_program_cnc/get",
            { params: data }
          )
          .then((response) => {
            //console.log(JSON.stringify(response.data.data), "数据源B");
            this.dataB = response.data.data;
          })
          .catch((error) => {
            this.treelodingB = false;
          })
          .finally(() => {
            this.treelodingB = false;
          });

      }
    },

    UploadhandleSelectNode(node) {
      // //console.log('选中节点:', node);
      this.datamid = Math.abs(node.key);
      this.midname = node.title;
    },
    adddepartment() {
      var data = {
        ...this.addpartment
      };
      this.add_button2 = true;
      this.$axios
        .post("api/User/AddDepartment",
          data
        )
        .then((response) => {
          if (response.data.ret === 1) {

            if (response.data.data) {
              this.add_button2 = false;
              this.modal2 = false;
              this.$Message.success("添加成功！");
              this.addpartment = {
                name: '',
                parentid: -1,
                is_first: 0,
                code: '',
                remok: ''
              };
              this.departmentTree();
            }
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button2 = false;
        });
    },
    modifyepartment() {
      var data = {
        ...this.addpartment

      };
      this.add_button2 = true;
      this.$axios
        .post("api/User/ModifyDepartment",
          data
        )
        .then((response) => {
          if (response.data.ret === 1) {

            if (response.data.data) {
              this.add_button2 = false;
              this.modal2 = false;
              this.$Message.success("修改成功！");
              this.addpartment = {
                name: '',
                parentid: -1,
                is_first: 0,
                code: '',
                remok: ''
              };
              this.departmentTree();
            }
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button2 = false;
        });
    },
    departmentTree() {
      this.selectnode = {
        name: '',
        parentname: '',
        code: null,
        remok: null,
      };
      this.treeloding = true;
      this.$axiosgher
        .get("iotMdc/v1/MachineLocation/GetTreeList")
        .then((response) => {
          // //console.log(response.data, "测试");
          this.data = response.data;
          // var JSONdata = JSON.stringify(response.data);
          // this.uploaddata = JSON.parse(JSONdata);
        })
        .catch((error) => { })
        .finally(() => {
          this.treeloding = false;
        });
    },
    uploadtmentTree() {
      this.selectnode = {
        name: '',
        parentname: '',
        code: null,
        remok: null,
      };
      this.treeloding = true;
      this.$axiosgher
        .get("iotMdc/v1/MachineLocation/GetTreeListWithMachines")
        .then((response) => {
          this.uploaddata = response.data;
        })
        .catch((error) => { })
        .finally(() => {
          this.treeloding = false;
        });
    },
    departmentTreeA() {
      this.selectnode = {
        name: '',
        parentname: '',
        code: null,
        remok: null,
      };

      let url = "iotMdc/v1/MachineLocation/GetTreeList"
      if (this.downSelectLeftInfo.value !== `服务器`) {
        url = "iotMdc/v1/MachineLocation/GetTreeListWithMachines"
      }
      this.treelodingA = true;
      this.$axiosgher
        .get(url)
        .then((response) => {
          // //console.log(response.data, "测试");
          this.TreedataA = response.data;
          var JSONdata = JSON.stringify(response.data);
          // this.uploaddata = JSON.parse(JSONdata);
        })
        .catch((error) => { })
        .finally(() => {
          this.treelodingA = false;
        });
    },
    departmentTreeB() {
      this.selectnode = {
        name: '',
        parentname: '',
        code: null,
        remok: null,
      };
      let url = "iotMdc/v1/MachineLocation/GetTreeList"
      if (this.downSelectRightInfo.value !== `服务器`) {
        url = "iotMdc/v1/MachineLocation/GetTreeListWithMachines"
      }
      this.treelodingB = true;
      this.$axiosgher
        .get(url)
        .then((response) => {
          // //console.log(response.data, "测试");
          this.TreedataB = response.data;
          var JSONdata = JSON.stringify(response.data);
          // this.uploaddata = JSON.parse(JSONdata);
        })
        .catch((error) => { })
        .finally(() => {
          this.treelodingB = false;
        });
    },
    renderContent(h, { root, node, data }) {
      return h('span', {
        style: {
          display: 'inline-block',
          width: '100%'
        }
      }, [
        h('span', data.title),
        h('span', {
          style: {
            display: 'inline-block',
            float: 'right',
            marginRight: '32px'
          }
        }, [
          // 添加修改按钮
          h(resolveComponent('Button'), {
            ...this.buttonProps,
            icon: 'ios-create-outline',
            style: {
              marginRight: '8px'
            },
            onClick: () => { this.modify(data) }
          }),
          h(resolveComponent('Button'), {
            ...this.buttonProps,
            icon: 'ios-add',
            style: {
              marginRight: '8px'
            },
            onClick: () => { this.append(data) }
          }),
          h(resolveComponent('Button'), {
            ...this.buttonProps,
            icon: 'ios-remove',
            onClick: () => { this.remove(root, node, data) }
          })
        ])
      ]);
    },
    selectime(value) {
      this.startTime = value[0]; // 开始时间
      this.endTime = value[1]; // 结束时间
    },
    append(data) {
      // //console.log('增加节点', data);
    },
    remove(root, node, data) {
      //  //console.log('删除节点:', data);
    },
    // 添加修改方法
    modify(data) {
      // 这里可以实现具体的修改逻辑，例如弹出修改框等
      //  //console.log('修改节点:', data);
    },
    //查询
    search() {
      this.tableloading = true;
      var data = {
        LocationId: this.machineLocationId,
        page: this.page,
        pagesize: this.pagesize,
        StartTime: this.startTime == "" ? null : this.startTime,
        EndTime: this.endTime == "" ? null : this.endTime,
      };

      if (this.seachInput.username && this.seachInput.username != "")
        data["UseName"] = this.seachInput.username;
      if (this.operateType && this.operateType != "")
        data["OperateType"] = this.operateType;

      this.$axiosgher
        .post("iotDnc/v1/DncFileInfo/db_main_info/get", data)
        .then((response) => {
          if (response.data.code === 1) {
            this.tableData = response.data.data.data;
            this.total = response.data.data.total;
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.tableloading = false;
        });
    },
    //加载查询
    recordsearch() {
      this.recordtableloading = true;
      var data = {
        page: this.page,
        pagesize: this.pagesize,
        CheckType: 1,
      };
      if (this.startTime && this.startTime != "")
        data["StartTime"] = this.startTime;
      if (this.endTime && this.endTime != "")
        data["EndTime"] = this.endTime;
      if (this.seachInput.username && this.seachInput.username != "")
        data["UseName"] = this.seachInput.username;
      if (this.operateType && this.operateType != "")
        data["OperateType"] = this.operateType;
      this.$axiosgher
        .post("iotDnc/v1/DncFileInfo/db_operate_info/get", data)
        .then((response) => {
          if (response.data.code === 1) {
            this.recordtableData = response.data.data.data;
            this.total = response.data.data.total;
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.recordtableloading = false;
        });
    },
    //添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "程序新增";
    },
    //修改按钮点击事件
    Edite() {
      // alert(JSON.stringify(this.tableRow));
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改客户";
      this.formData.password = this.tableRow.passWord;
      this.formData.account = this.tableRow.userNumber;
      this.formData.name = this.tableRow.userName;
      this.formData.sex = this.tableRow.sex + "";
      this.formData.phone = this.tableRow.userPhone;
      this.formData.mailbox = this.tableRow.userMailbox;
      this.formData.departmentid = this.tableRow.departmentid;
      this.formData.worknumber = this.tableRow.worknumber;

      this.backgroundImageUrl = this.tableRow.img_url == null ? "img/shangchuan.png" : this.baseurl + this.tableRow.img_url;
      // alert(this.tableRow.img_url);//+this.tableRow.img_url
    },
    //删除按钮点击事件
    Delete() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      var data = {
        id: this.tableRow.id,
      };

      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条数据吗？</p>",
        loading: true,
        onOk: () => {
          var data = {
            userid: this.tableRow.userId,
          };

          this.$axios
            .post("api/User/Delete", data)
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.search();
                this.tableRow = [];
              }
            })
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });
        },

      });
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      // //console.log(this.modal_title, "窗体名称");
      if (this.modal_title == "上传子程序") {
        this.add_button = true;
        const formData = new FormData();
        // //console.log(this.selectedFile);
        if (this.selectedFile) {
          formData.append('file', this.selectedFile);
        }
        formData.append('programName', this.formData.programName);
        formData.append('version', this.formData.version);
        formData.append('remark', this.formData.remark);
        formData.append('mainid', this.formData.mainid);
        // //console.log(formData, "添加子程序数据");
        // //console.log(JSON.stringify(this.selectedFile), "文件数据");
        this.$axiosgher
          .post("iotDnc/v1/DncUpload/db_sub_info/add", formData)
          .then((response) => {
            if (response.data.ret === 1) {
              this.$Message.success("子程序新增成功！");
              this.tableRow = [];
            }
            else
              this.$Message.error(result.data?.msg);
          })
          .catch((error) => { })
          .finally(() => {
            this.formData = {
              file: "",
              programName: "",
              version: "",
              remark: "",
              mainid: 0,
            },
              this.add_button = false;
            this.modal = false;
            this.handleSelectNode(this.selectnode)
          });
      }
      else {
        this.add_button = true;
        const formData = new FormData();
        // //console.log(this.selectedFile);
        if (this.selectedFile) {
          formData.append('file', this.selectedFile);
        }
        formData.append('programName', this.formData.programName);
        formData.append('version', this.formData.version);
        formData.append('remark', this.formData.remark);
        if (this.machineLocationId == 0) {
          this.$Message.success("请选择对应工序后进行添加！");
          return;
        }
        formData.append('machineLocationId', this.machineLocationId);
        // //console.log(formData, "添加数据");
        // //console.log(JSON.stringify(this.selectedFile), "文件数据");
        this.$axiosgher
          .post("iotDnc/v1/DncUpload/db_main_info/add", formData)
          .then((response) => {

            this.$Message.success("已成功发起申请！请耐心等待！");
          })
          .catch((error) => { })
          .finally(() => {
            this.formData = {
              file: "",
              programName: "",
              version: "",
              remark: "",
            },
              this.add_button = false;
            this.modal = false;
            this.handleSelectNode(this.selectnode)
          });
      }
    },
    modal_edite() {
      this.edite_button = true;
      var data = {
        DncProgramInfoId: this.formData.dncProgramInfoId,
        Version: this.formData.version,
        Remark: this.formData.remark,
        ProgramName: this.formData.programName
      };

      this.$axiosgher
        .post("iotDnc/v1/DncUpload/db_program_info/update", data)
        .then((response) => {
          this.$Message.success("已成功发起申请！请耐心等待！");
          this.modaledite = false;
          this.search();
          this.formData = {
            Remark: "",
            Version: "",
            ProgramName: "",
            DncProgramInfoId: 0,
          };
          this.tableRow = [];
        })
        .catch((error) => { })
        .finally(() => {
          this.edite_button = false;
        });
    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;

      var data = {
        ...this.formData,
        path:
          this.backgroundImageUrl == "img/shangchuan.png"
            ? ""
            : this.backgroundImageUrl.replace(this.$axios.defaults.baseURL, ""),
        userid: this.tableRow.userId,
      };

      this.$axios
        .post("api/User/Edit", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.search();
            this.formData = {
              password: "",
              account: "",
              name: "",
              sex: "1",
              phone: "", //手机号
              mailbox: "", //邮箱
              departmentid: 0,
              worknumber: ''
            };

            this.tableRow = [];
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },
    // 列表 多选框点击事件
    handleSelectRow(row) {
      this.tablecheckRow = row;
    },
    recordhandleSelectRow(row) {
      this.recordtablecheckRow = row;
    },
    // 列表A点击事件
    handleRowChangeA(row) {
      if (this.downSelectLeftInfo.value === `机床`) {
        var data = {
          mid: this.LocationId,
          programName: row.name,
        };
        this.$axiosgher
          .get("iotDnc/v1/DncDownload/cnc_program_file/download", { params: data })
          .then((response) => {
            if (response.data.code === 1) {
              // 判断 response.data.data 是否为链接
              if (typeof response.data.data === "string" && response.data.data.startsWith("http")) {
                return this.$axiosgher.get(response.data.data).then((linkResponse) => {
                  this.previewCodeDataA = linkResponse.data;
                  // 初始化预览行数据（无高亮）
                  this.previewLinesA = this.previewCodeDataA.split(/\r?\n/).map(text => ({
                    text: text,
                    class: ''
                  }));
                });
              } else {
                this.previewCodeDataA = response.data.data;
                // 初始化预览行数据（无高亮）
                this.previewLinesA = this.previewCodeDataA.split(/\r?\n/).map(text => ({
                  text: text,
                  class: ''
                }));
              }
            }
          });
      } else {
        this.tableRow = row;
        var data = {
          dncProgramInfoId: row.id,
        };
        this.$axiosgher
          .get("iotDnc/v1/DncDownload/db_program_file/download", { params: data })
          .then((response) => {
            if (response.data.code === 1) {
              // 判断 response.data.data 是否为链接
              if (typeof response.data.data === "string" && response.data.data.startsWith("http")) {
                return this.$axiosgher.get(this.getRealUrl(response.data.data)).then((linkResponse) => {
                  this.previewCodeDataA = linkResponse.data;
                  // 初始化预览行数据（无高亮）
                  this.previewLinesA = this.previewCodeDataA.split(/\r?\n/).map(text => ({
                    text: text,
                    class: ''
                  }));
                });
              } else {
                this.previewCodeDataA = JSON.stringify(response.data.data);
                // 初始化预览行数据（无高亮）
                this.previewLinesA = this.previewCodeDataA.split(/\r?\n/).map(text => ({
                  text: text,
                  class: ''
                }));
              }
            }
          });
      }
    },

    handleRowChangeB(row) {
      this.tableRow = row;

      if (this.downSelectRightInfo.value === `服务器`) {
        var data = {
          dncProgramInfoId: row.id,
        };
        this.$axiosgher
          .get("iotDnc/v1/DncDownload/db_program_file/download", { params: data })
          .then((response) => {
            if (response.data.code === 1) {
              // 判断 response.data.data 是否为链接
              if (typeof response.data.data === "string" && response.data.data.startsWith("http")) {
                return this.$axiosgher.get(this.getRealUrl(response.data.data)).then((linkResponse) => {
                  this.previewCodeDataB = linkResponse.data;
                  // 初始化预览行数据（无高亮）
                  this.previewLinesB = this.previewCodeDataB.split(/\r?\n/).map(text => ({
                    text: text,
                    class: ''
                  }));
                });
              } else {
                this.previewCodeDataB = JSON.stringify(response.data.data);
                // 初始化预览行数据（无高亮）
                this.previewLinesB = this.previewCodeDataB.split(/\r?\n/).map(text => ({
                  text: text,
                  class: ''
                }));
              }
            }
          });
      } else {
        var data = {
          mid: this.LocationId,
          programName: row.name,
        };
        this.$axiosgher
          .get("iotDnc/v1/DncDownload/cnc_program_file/download", { params: data })
          .then((response) => {
            if (response.data.code === 1) {
              // 判断 response.data.data 是否为链接
              if (typeof response.data.data === "string" && response.data.data.startsWith("http")) {
                return this.$axiosgher.get(response.data.data).then((linkResponse) => {
                  this.previewCodeDataB = linkResponse.data;
                  // 初始化预览行数据（无高亮）
                  this.previewLinesB = this.previewCodeDataB.split(/\r?\n/).map(text => ({
                    text: text,
                    class: ''
                  }));
                });
              } else {
                this.previewCodeDataB = response.data.data;
                // 初始化预览行数据（无高亮）
                this.previewLinesB = this.previewCodeDataB.split(/\r?\n/).map(text => ({
                  text: text,
                  class: ''
                }));
              }
            }
          });
      }
    },
    recordhandleRowChange(row) {
      this.recordtableRow = row;

    },
    // 选择页数的点击事件_传输记录
    changePage(value) {
      this.page = value;
      this.recordsearch();
    },
    // 选择页数的点击事件_程序管理
    changePage1(value) {
      this.page = value;
      this.search();
    },
    //选择最多显示数量的事件_传输记录
    handlePageSize(value) {
      this.pagesize = value;
      if (this.pagesize > 10) {
        this.tableheight = 630;
      } else {
        this.tableheight = 450;
      }
      this.recordsearch();
    },


    handleLeftSelectChange() {
      console.log(this.downSelectLeftInfo, "this.downSelectLeftInfo");
      this.initializeA();
      this.departmentTreeA();
      // this.departmentTreeB();
    },
    handleRightSelectChange() {
      this.initializeB();
      this.departmentTreeB();
    },
    //选择最多显示数量的事件_程序管理
    handlePageSize1(value) {
      this.pagesize = value;
      if (this.pagesize > 10) {
        this.tableheight = 630;
      } else {
        this.tableheight = 450;
      }
      this.search();
    },


    //上传图片
    unloadimg() {
      const token = this.$getCache("token");
      // 由于比较特殊 就用原生的上传了
      var fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.style.display = "none";
      var _this = this;
      fileInput.addEventListener("change", function () {
        var file = this.files[0];

        // 创建XMLHttpRequest对象
        var xhr = new XMLHttpRequest();
        xhr.open("POST", _this.baseurl + "api/file/Upload", true);

        //设置请求头
        xhr.setRequestHeader("Token", token);

        //创建FormData对象，用于发送文件数据
        var formData = new FormData();
        formData.append("file", file);

        //监听上传进度
        xhr.upload.onprogress = function (event) {
          if (event.lengthComputable) {
            var percentComplete = (event.loaded / event.total) * 100;
            // //console.log("上传进度：" + percentComplete.toFixed(2) + "%");
          }
        };

        //监听请求完成
        xhr.onload = function () {
          var result = JSON.parse(xhr.responseText);
          if (xhr.status === 200) {
            _this.$Message.success("上传成功!");
            if (result.ret == 1) {
              _this.backgroundImageUrl =
                _this.$axios.defaults.baseURL + result.data;
            }
          } else {
            _this.$Message.error(result.messagex);
          }
        };

        //监听请求错误
        xhr.onerror = function () {
          _this.$Message.error("请求出错！");
        };

        //发送请求
        xhr.send(formData);
      });

      //触发文件选择
      fileInput.click();
    },

    unloadfile() {
      const token = this.$getCache("token");
      // 由于比较特殊 就用原生的上传了
      var fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "/*";
      fileInput.style.display = "none";
      var _this = this;
      fileInput.addEventListener("change", function () {
        // //console.log("上传");
        var file = this.files[0];
        if (file) {
          _this.selectedFile = file;
          _this.selectedFileName = file.name; // 保存文件名到变量
          //  //console.log(_this.selectedFileName, '上传的文件名');

          // 创建 FormData 对象，用于发送文件数据
          // var formData = new FormData();
          // formData.append("file", file);
          // 这里可以添加发送请求的代码
        }
      });
      // 触发文件选择
      fileInput.click();
    },
    removefile() {
      this.selectedFile = null;
      this.selectedFileName = "";
    },
    compareProgram() {
      this.compareButtonLoading = true;

      try {
        // 获取两个文本内容
        const textA = this.previewCodeDataA || '';
        const textB = this.previewCodeDataB || '';

        // 使用diff-match-patch的行级比对
        const dmp = new diff_match_patch();
        const a = dmp.diff_linesToChars_(textA, textB);
        const diffs = dmp.diff_main(a.chars1, a.chars2, false);
        dmp.diff_charsToLines_(diffs, a.lineArray);

        // 处理差异并生成带标记的行数据
        this.previewLinesA = this.processDiffForDisplay(textA, diffs, 'A');
        this.previewLinesB = this.processDiffForDisplay(textB, diffs, 'B');

        // 详细分析差异
        this.analyzeDiff(diffs, textA, textB);

        // 显示对比统计信息
        const stats = this.getDiffStatsFromLines(this.previewLinesA, this.previewLinesB);
        this.$Message.success(`对比完成！ ${stats.added} 处新增，${stats.deleted} 处删除，${stats.changed} 处修改`);
      } catch (error) {
        console.error('对比过程中出现错误:', error);
        this.$Message.error('对比失败，请重试');
      } finally {
        this.compareButtonLoading = false;
      }
    },

    // 处理差异数据，生成带标记的行数据
    processDiffForDisplay(originalText, diffs, side) {
      const lines = [];
      let lineNumber = 0;

      // 将原始文本按行分割
      const originalLines = originalText.split(/\r?\n/);

      if (side === 'A') {
        // 程序A（参考文本）：处理删除的行
        diffs.forEach(([op, text]) => {
          const linesArray = text.endsWith("\n")
            ? text.slice(0, -1).split("\n")
            : text.split("\n");

          linesArray.forEach((line) => {
            if (op === 0) {
              // 相同行
              lines.push({
                text: line,
                class: '',
                lineNumber: ++lineNumber,
                type: 0
              });
            } else if (op === -1) {
              // 删除行
              lines.push({
                text: line,
                class: 'diff-deleted',
                lineNumber: ++lineNumber,
                type: -1
              });
            } else if (op === 1) {
              // 新增行（在程序A中显示为空行）
              lines.push({
                text: '',
                class: 'diff-blank',
                lineNumber: ++lineNumber,
                type: 0
              });
            }
          });
        });
      } else {
        // 程序B（差异文本）：处理新增的行
        diffs.forEach(([op, text]) => {
          const linesArray = text.endsWith("\n")
            ? text.slice(0, -1).split("\n")
            : text.split("\n");

          linesArray.forEach((line) => {
            if (op === 0) {
              // 相同行
              lines.push({
                text: line,
                class: '',
                lineNumber: ++lineNumber,
                type: 0
              });
            } else if (op === -1) {
              // 删除行（在程序B中显示为空行）
              lines.push({
                text: '',
                class: 'diff-blank',
                lineNumber: ++lineNumber,
                type: 0
              });
            } else if (op === 1) {
              // 新增行
              lines.push({
                text: line,
                class: 'diff-added',
                lineNumber: ++lineNumber,
                type: 1
              });
            }
          });
        });
      }

      return lines;
    },



    // 详细分析差异数据
    analyzeDiff(diffs, textA, textB) {
      let currentPos = 0;
      diffs.forEach(([type, text], index) => {
        const lines = text.split(/\r?\n/);
        currentPos += lines.length;
      });
      // 分析实际的行差异
      const linesA = textA.split(/\r?\n/);
      const linesB = textB.split(/\r?\n/);
      // 找出实际的新增和删除行
      const maxLines = Math.max(linesA.length, linesB.length);
      for (let i = 0; i < maxLines; i++) {
        const lineA = linesA[i] || '';
        const lineB = linesB[i] || '';
      }

    },

    // 为程序A获取CSS类名
    getDiffClassForSideA(diffs, originalText, lineIndex) {
      const diffType = this.getDiffTypeForSideA(diffs, originalText, lineIndex);
      return this.getDiffClass(diffType);
    },

    // 为程序B获取CSS类名
    getDiffClassForSideB(diffs, originalText, lineIndex) {
      const diffType = this.getDiffTypeForSideB(diffs, originalText, lineIndex);
      return this.getDiffClass(diffType);
    },





    // 根据差异类型获取CSS类名
    getDiffClass(diffType) {
      switch (diffType) {
        case 1: // 插入
          return 'diff-added';
        case -1: // 删除
          return 'diff-deleted';
        case 0: // 相同
        default:
          return '';
      }
    },

    // 获取差异统计信息
    getDiffStats(diffs) {
      let added = 0;
      let deleted = 0;
      let changed = 0;

      diffs.forEach(([type, text]) => {
        if (text.trim() === '') return;

        switch (type) {
          case 1: // 插入
            added += text.split(/\r?\n/).filter(line => line.trim() !== '').length;
            break;
          case -1: // 删除
            deleted += text.split(/\r?\n/).filter(line => line.trim() !== '').length;
            break;
          case 0: // 相同
            // 不统计相同的部分
            break;
        }
      });

      // 计算修改的行数（取新增和删除的较小值）
      changed = Math.min(added, deleted);
      added -= changed;
      deleted -= changed;

      return { added, deleted, changed };
    },

    // 从行数据获取差异统计信息（用于模板显示）
    getDiffStatsFromLines(linesA, linesB) {
      let added = 0;
      let deleted = 0;
      let changed = 0;

      // 统计程序A中删除的行
      linesA.forEach(line => {
        if (line.type === -1) deleted++;
      });

      // 统计程序B中新增的行
      linesB.forEach(line => {
        if (line.type === 1) added++;
      });

      // 计算修改的行数（取新增和删除的较小值）
      changed = Math.min(added, deleted);
      added -= changed;
      deleted -= changed;

      return { added, deleted, changed };
    },


    UploadPrograms() {
      this.uploadButtonLoading = true;
      var data = {
        Ids: this.subassembly,
        Mid: this.datamid
      };
      if (this.datamid == 0) {
        this.$Message.success("请选择对应设备！");
        this.uploadButtonLoading = false;
        return;
      }
      this.$axiosgher
        .post("iotDnc/v1/DncUpload/cnc_upload_file", data)
        .then((response) => {
          if (response.data.code === 1) {
            this.$Message.success("主程序上传成功！");
          }
          else
            alert(response.data.msg);
        })
        .catch((error) => { alert(error) })
        .finally(() => {
          this.uploadButtonLoading = false;
          this.UploadModalVisible = false;
        });
    },
    Programs(datas) {
      // //console.log(datas, "子程序1");
      this.$axiosgher
        .get("iotDnc/v1/DncUpload/cnc_upload_file", { params: datas })
        .then((response) => {
          if (response.data.code === 1) {
            this.$Message.success(`子程序${datas.dncProgramInfoId}上传成功！`);
            //可根据需要重置表单数据
          }
        })
        .catch((error) => { })
    },

    initialize() {
      this.dataA = [];
      this.dataB = [];
      this.previewCodeDataA = "";
      this.previewCodeDataB = "";
      this.previewLinesA = []; // 清空旧数据
      this.previewLinesB = []; // 清空旧数据
    },

    initializeA() {
      this.dataA = [];
      this.previewCodeDataA = "";
      this.previewLinesA = []; // 清空旧数据
    },
    initializeB() {
      this.dataB = [];
      this.previewCodeDataB = "";
      this.previewLinesB = []; // 清空旧数据
    }

  },
  computed: {

  },
};
</script>

<style lang="less" scoped>
.page {
  // float: left;
  // overflow: hidden;
  // overflow: auto;
  height: 95%;

  .header {
    min-height: 30px;
    overflow: hidden;
    padding-top: 0px;
    padding-bottom: 0px;
  }

  .auto-resize-textarea {
    flex: 1;
    // min-height: 100px;
    // max-height: 60vh;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    resize: none;
    font-family: monospace;
    transition: height 0.2s ease;
    box-sizing: border-box;
  }

  .Seach-Line {
    margin-bottom: 0px;
  }

  .header-hd {
    height: 65px;
  }

  .body {
    padding-bottom: 60px;
  }
}

.hd {
  height: 120px !important;
  // margin-bottom: 30px;
}

.line2 {
  height: 60px !important;
}

.title {
  background-color: #515a6e;
}

.modal-body {
  height: 200px;
  width: 100%;

  .upload {
    width: 150px;
    height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 3px dashed #dddddd;
  }

  .Unloadimg-Input {
    width: 120px;
    height: 120px;
    // background-color: red;
    // background: url(/src/img/shangchuan.png)no-repeat;
    background-size: 100% 100%;
  }

  .modal-body-left {
    float: left;
    width: 25%;
    height: 100%;
  }

  .modal-body-right {
    float: left;
    width: 75%;
    height: 100%;

    .modal-body-right-line {
      height: 50px;
      width: 100%;
      // background-color: red;
    }
  }

  .modal-filter {
    height: 50px;
    width: 240px;
    float: left;
    display: flex;
    align-items: center;
    justify-content: center;

    Input {
      line-height: 29px;
    }

    .Radio-Class {
      width: 60px;
    }

    label {
      font-size: 12px;
      width: 150px;
      text-align: right;
    }

    // Input {

    //   height: 28px;
    //   width: 120px;
    // }
  }
}

.left-page {
  display: block;
  width: 30%;
  height: 100%;
  margin-right: 20px;
}

.page-right {
  margin-left: 1%;
  // width: 86%;
  width: 79%;
  // overflow: auto;

  // border: 1px solid #e8eaec;
  height: 100%;
  padding-bottom: 10px;
  background-color: #ffffff;
  border-radius: 15px;
  float: left;
  // min-width: 50%;

  .page-right-body {
    width: 100%;
    height: 90%;
    padding: 20px;
    padding-top: 13px;
    padding-bottom: 0px;
    overflow: auto;
    position: relative;

    .page-right-body-center {
      width: 245px;
      height: 300px;
      position: absolute;
      top: 42%;
      left: 44%;
      transform: translate(-40%, -50%);
      // background-color: red;

      img {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      label {
        position: absolute;
        top: 77%;
        left: 54%;
        transform: translate(-50%, -50%);
        color: rgb(140, 140, 140);
        font-size: 16px;
        width: 100%;
        text-align: center;
      }

      Button {
        position: absolute;
        top: 90%;
        left: 54%;
        transform: translate(-50%, -50%);
        width: 60px;
        height: 40px;
        border: 1px solid #57a3f3;
        color: #57a3f3;
      }
    }

    // background-color: red;
    .page-right-body-item {
      float: left;
      width: 50%;
      height: 10%;
      // background-color: red;
      // margin-right: 3%;
      display: flex;
      justify-content: center;
      /* 水平居中 */
      align-items: center;

      .page-right-body-items {
        width: 96%;
        height: 80%;
        background-color: #f2f4f6;
        // color: ;
        text-align: center;
        border-radius: 5px;

        display: flex;
        /*使用flex布局 */
        justify-content: center;
        /* 水平居中 */
        align-items: center;
        /* 垂直居中 */
        // background-color: blue;
      }

      .page-right-body-items:hover {
        background-color: #515a6e;
        color: #ffffff;
        cursor: pointer;
      }
    }
  }
}

.diff-line {
  background-color: #ffebee;
  /* 浅红色背景 */
  border-left: 3px solid #ff5252;
  /* 左侧红色竖线 */
  margin: 2px 0;
  padding: 2px 5px;
}

.diff-added {
  background-color: #e8f5e8;
  /* 浅绿色背景 */
  border-left: 3px solid #4caf50;
  /* 左侧绿色竖线 */
  margin: 2px 0;
  padding: 2px 5px;
  color: #2e7d32;
}

.diff-deleted {
  background-color: #ffebee;
  /* 浅红色背景 */
  border-left: 3px solid #f44336;
  /* 左侧红色竖线 */
  margin: 2px 0;
  padding: 2px 5px;
  color: #c62828;
  text-decoration: line-through;
  /* 删除线 */
}

.diff-blank {
  background-color: #f8f8f8;
  color: #999;
  /* 空行样式 */
  border-left: 3px solid #ddd;
  margin: 2px 0;
  padding: 2px 5px;
}

/* 表格行样式 */
.diff-table tr.diff-added {
  background-color: #e8f5e8;
}

.diff-table tr.diff-added td.line-content {
  border-left: 3px solid #4caf50;
  padding-left: 12px;
}

.diff-table tr.diff-added .line-marker {
  color: #2e7d32;
}

.diff-table tr.diff-deleted {
  background-color: #ffebee;
}

.diff-table tr.diff-deleted td.line-content {
  border-left: 3px solid #f44336;
  padding-left: 12px;
  text-decoration: line-through;
}

.diff-table tr.diff-deleted .line-marker {
  color: #c62828;
}

.diff-table tr.diff-blank {
  background-color: #f8f8f8;
}

.diff-table tr.diff-blank td.line-content {
  border-left: 3px solid #ddd;
  padding-left: 12px;
  color: #999;
}

.multiline-text {
  overflow: auto;
  /* 水平和垂直方向都自动显示滚动条 */
  height: 200px;
  /* 进一步减少高度，边界上移 */
  padding: 0;
  /* 移除内边距，让表格占满空间 */
  border: 1px solid #ccc;
  /* 添加边框，便于查看 */
  box-sizing: border-box;
  /* 确保padding和border包含在尺寸内 */
  flex: 1;
  /* 占据剩余空间 */
  min-height: 0;
  /* 关键：允许flex子项收缩 */
}



.line-content {
  display: table-cell;
  width: 100%;
  white-space: pre-wrap;
  word-break: break-all;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 18px;
  padding: 0 12px 0 8px;
}

/* 差异表格样式 */
.diff-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.diff-table tr {
  height: 18px;
  vertical-align: top;
  border: none;
}

.diff-table tr:hover {
  background-color: #f5f5f5;
}

.diff-table td {
  padding: 0;
  border: none;
}

/* 行号列样式 */
.line-number {
  display: table-cell;
  width: 50px;
  min-width: 50px;
  color: #999;
  font-size: 14px;
  text-align: right;
  padding-right: 12px;
  user-select: none;
  background-color: #f8f9fa;
  border-right: 1px solid #e8eaec;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-weight: normal;
  position: sticky;
  left: 0;
  z-index: 1;
  line-height: 18px;
}

/* 行号标记样式 */
.line-marker {
  display: inline-block;
  width: 16px;
  text-align: center;
  margin-right: 6px;
  font-weight: bold;
  color: #666;
}

.compare-panel {
  flex: 1;
  border: 1px solid #e8eaec;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 240px;
  /* 固定高度：200px文本区域 + 40px头部 */
  max-height: 240px;
  /* 最大高度限制 */
  min-height: 0;
  /* 关键：允许flex子项收缩 */
}

.compare-panel-header {
  background-color: #f8f9fa;
  padding: 6px 15px;
  font-weight: bold;
  border-bottom: 1px solid #e8eaec;
  text-align: center;
  color: #515a6e;
  flex-shrink: 0;
  /* 防止头部被压缩 */
  height: 32px;
  /* 减少头部高度 */
  display: flex;
  align-items: center;
  justify-content: center;
}

.diff-stats {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 8px 15px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e8eaec;
  margin-bottom: 8px;
}

.diff-stats-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.diff-stats-label {
  font-weight: bold;
  color: #515a6e;
}

.diff-stats-value {
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: bold;
  min-width: 30px;
  text-align: center;
}

.diff-stats-value.added {
  background-color: #e8f5e8;
  color: #2e7d32;
}

.diff-stats-value.deleted {
  background-color: #ffebee;
  color: #c62828;
}

.diff-stats-value.changed {
  background-color: #fff3e0;
  color: #ef6c00;
}

/* 确保模态框内容不会溢出 */
.ivu-modal-body {
  overflow-x: hidden;
  max-height: 80vh;
  /* 限制模态框最大高度为视口高度的80% */
  overflow-y: auto;
  /* 如果内容过多，模态框本身也可以滚动 */
}

/* 确保对比结果容器不会溢出 */
.compare-result-container {
  max-height: calc(80vh - 200px);
  /* 为其他元素预留空间 */
  overflow: hidden;
}

/* 响应式布局优化 */
@media (max-width: 1400px) {
  .compare-panel {
    height: 220px;
  }

  .multiline-text {
    height: 188px;
  }
}

@media (max-width: 768px) {
  .compare-panel {
    height: 180px;
  }

  .multiline-text {
    height: 148px;
    font-size: 12px;
    line-height: 14px;
  }
}

/* 强制防止内容溢出的关键规则 */
.compare-panel {
  overflow: hidden !important;
  height: 240px !important;
  max-height: 240px !important;
}

.multiline-text {
  overflow: auto !important;
  max-height: none !important;
  height: 200px !important;
  min-height: 0 !important;
}

/* 确保行内容不会水平溢出 */
.line-content {
  word-wrap: break-word;
  overflow-wrap: break-word;
  max-width: 100%;
  white-space: pre-wrap;
}

/* 严格控制对比区域总高度 */
.compare-result-container {
  max-height: 320px !important;
  /* 进一步减少总高度，边界上移 */
  overflow: hidden !important;
}

/* 确保统计信息区域不会占用过多空间 */
.diff-stats {
  padding: 10px !important;
  margin-bottom: 10px !important;
}

/* 强制限制flex容器高度 */
.compare-panel {
  flex-shrink: 0 !important;
}

/* 参考文本面板特殊样式 */
.compare-panel:first-child .compare-panel-header {
  background-color: #e3f2fd;
  color: #1976d2;
  border-bottom-color: #2196f3;
}

/* 差异文本面板特殊样式 */
.compare-panel:last-child .compare-panel-header {
  background-color: #fff3e0;
  color: #f57c00;
  border-bottom-color: #ff9800;
}

.page-left {
  // width: 13%;
  width: 20%;
  height: 100%;
  background-color: #ffffff;
  // border: 1px solid #e8eaec;
  float: left;
  // min-width: 50%;
  border-radius: 15px;
  padding: 10px;

  .page-left-top {
    width: 100%;
    height: 50px;
    margin-bottom: 15px;
    display: flex;
    justify-content: center;
    /* 水平居中 */
    align-items: center;
    /* 垂直居中 */
    // background-color: #ccc;
  }

  .page-data-bodys {
    width: 100%;
    height: 100%;
    position: relative;
  }

  .page-left-body {
    width: 100%;
    height: 90%;

    position: relative;
    display: flex;
    justify-content: center;
    /* 水平居中 */
    align-items: center;

    /* 垂直居中 */
    .page-left-body-left {
      width: 600px;
      margin-right: 10px;

      img {
        float: right;
      }
    }

    .page-left-body-center {
      width: 516.3px;
      // background-color: red;
      height: 258px;

      .page-left-body-center-item {
        width: 100%;
        height: 50px;
        // background-color: blue;

        .label1 {
          line-height: 50px;
          font-size: 24px;
          font-weight: 400;
          color: #262626;
        }

        .label2 {
          line-height: 50px;

          color: #515a6e;
          font-size: 20px;
          margin-top: 24px;
        }

        .label3 {
          line-height: 24px;

          color: #bfbfbf;
          font-size: 16px;
        }

        .label4 {
          line-height: 24px;

          color: #262626;
          font-size: 20px;
        }

        .label5 {
          color: #bfbfbf;
          font-size: 14px;
          margin-left: 6px;
        }
      }
    }
  }
}

.tableClass {
  overflow-y: scroll !important;
  /* 强制显示垂直滚动条 */
  // height: 600px; /* 设置固定高度 */
  // min-height: 600px; /* 设置最小高度 */
  // padding-bottom: 20px; /* 添加一些底部填充 */
}

.demo-tree-render .ivu-tree-title {
  width: 100%;
}

.ivu-tree-title {
  font-size: 12px !important;

  button {
    height: 25px !important;
  }
}
</style>