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
        <Spin
          size="large"
          fix
          :show="treeloding"
        ></Spin>
        <TreeComponent
          :loading="true"
          :data="data"
          style="overflow-y: auto;width: 100%;height: 90%;"
          @toggle-expand="handleToggleExpand"
          @add-node="handleAddNode"
          @edit-node="handleEditNode"
          @delete-node="handleDeleteNode"
          @select-node="handleSelectNode"
        ></TreeComponent>
      </div>
    </div>
    <div class="page-right">
      <Tabs value="name1">
        <TabPane
          label="当前文件"
          name="name1"
        >
          <Table
            size="small"
            :loading="tableloading"
            @on-current-change="handleRowChange"
            @on-selection-change="handleSelectRow"
            highlight-row
            max-height="500"
            :data="tableData"
            row-key="id"
            :columns="tableColumns"
            class="tableClass"
          >
            <template #action="{ row, index }">
              <Button
                type="primary"
                size="small"
                style="margin-right: 5px"
                @click="preview(row)"
              >预览</Button>
              <!-- <Button type="primary" size="small" style="margin-right: 5px" @click="details(row)">子程序</Button> -->
              <!-- <Button type="primary" size="small" style="margin-right: 5px" @click="edit(row)">编辑</Button> -->
              <Button
                type="primary"
                size="small"
                style="margin-right: 5px"
                @click="programupload(row)"
              >上传</Button>
              <!-- <Button
                type="primary"
                size="small"
                style="margin-right: 5px"
                @click="compare(row)"
              >对比</Button> -->
              <Button
                type="primary"
                size="small"
                style="margin-right: 5px"
                @click="download(row)"
              >下载</Button>
              <Button
                type="error"
                size="small"
                @click="removes(row)"
              >删除</Button>
            </template>
          </Table>
        </TabPane>

        <TabPane
          label="操作记录"
          name="name3"
        >
          <div class="header-hd">
            <div class="Seach-Line">
              <div class="filter">
                <label for="">操作人：</label>
                <Input
                  size="small"
                  v-model="seachInput.username"
                ></Input>
              </div>
              <div class="filterTime">
                <label for="">创建日期：</label>
                <DatePicker
                  size="small"
                  id="日期"
                  type="datetimerange"
                  :value="DateRg"
                  confirm
                  transfer
                  placeholder=""
                  format="yyyy-MM-dd HH:mm"
                  @on-change="selectime"
                ></DatePicker>
              </div>
              <div class="filter">
                <label for="">类型：</label>
                <Select
                  v-model="modalselect"
                  @on-change="changges"
                  placeholder="请选择类型"
                  style="width:140px"
                >
                  <Option
                    v-for="item in cityList"
                    :value="item"
                    :key="item.value"
                  >{{ item.label }}</Option>
                </Select>
              </div>
              <div
                class="filter"
                style="width: 80px;"
              >
                <Button
                  type="primary"
                  icon="ios-search"
                  @click="recordsearch()"
                >查询</Button>
              </div>
              <!-- <div class="filter" style="width: 80px;">
                <Button type="success" icon="md-add-circle" @click="Add()">导出</Button>
              </div> -->
            </div>
          </div>
          <Table
            size="small"
            max-height="500"
            :loading="recordtableloading"
            @on-current-change="recordhandleRowChange"
            @on-selection-change="recordhandleSelectRow"
            highlight-row
            :data="recordtableData"
            :columns="recordtableColumns"
            class="tableClass"
          >
            <template #action="{ row, index }">
              <!-- <Button type="primary" size="small" style="margin-right: 5px" @click="">预览</Button>
                <Button type="primary" size="small" style="margin-right: 5px" @click="">详情</Button> -->
            </template>
          </Table>
          <div class="page_fy ">
            <div class="pages">
              <Page
                :total="total"
                :current="page"
                @on-change="changePage"
                show-elevator
                show-sizer
                show-total
                @on-page-size-change="handlePageSize"
                :page-size-opts="[10, 20, 30, 40, 100]"
              ></Page>
            </div>
          </div>
        </TabPane>
        <TabPane
          label="变更记录"
          name="name4"
        >
          <div class="header-hd">
            <div class="Seach-Line">
              <div class="filter">
                <label for="">创建人：</label>
                <Input
                  size="small"
                  v-model="this.programs"
                ></Input>
              </div>
              <div class="filterTime">
                <label for="">创建日期：</label>
                <DatePicker
                  size="small"
                  id="日期"
                  type="datetimerange"
                  :value="DateRg"
                  confirm
                  transfer
                  placeholder=""
                  format="yyyy-MM-dd HH:mm"
                  @on-change="selectimechangemode"
                ></DatePicker>
              </div>
              <div class="filter">
                <label for="">变更类型：</label>
                <Select
                  v-model="modalselect"
                  @on-change="changemodes"
                  placeholder="请选择类型"
                  style="width:140px"
                >
                  <Option
                    v-for="item in changeModeList"
                    :value="item"
                    :key="item.value"
                  >{{ item.label }}</Option>
                </Select>
              </div>
              <div
                class="filter"
                style="width: 80px;"
              >
                <Button
                  type="primary"
                  icon="ios-search"
                  @click="changesearch()"
                >查询</Button>
              </div>
              <!-- <div class="filter" style="width: 80px;">
                <Button type="success" icon="md-add-circle" @click="Add()">导出</Button>
              </div> -->
            </div>
          </div>
          <Table
            size="small"
            max-height="400"
            :loading="changetableloading"
            @on-current-change="recordhandleRowChange"
            @on-selection-change="recordhandleSelectRow"
            highlight-row
            :data="changetableData"
            :columns="changetableColumns"
            class="tableClass"
          >
            <template #action="{ row, index }">
              <!-- <Button type="primary" size="small" style="margin-right: 5px" @click="">预览</Button>
                <Button type="primary" size="small" style="margin-right: 5px" @click="">详情</Button> -->
            </template>
          </Table>

          <div class="page_fy ">
            <div class="pages">
              <Page
                :total="total"
                :current="page"
                @on-change="changePage1"
                show-elevator
                show-sizer
                show-total
                @on-page-size-change="handlePageSize1"
                :page-size-opts="[10, 20, 30, 40, 100]"
              ></Page>
            </div>
          </div>
        </TabPane>
        <!-- <TabPane label="备份记录" name="name5">
          <div class="header hd">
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
              <div class="filter">
                <label for="">类型：</label>
                <Select v-model="modalselect" @on-change="changges" placeholder="请选择类型" style="width:140px">
                  <Option v-for="item in cityList" :value="item" :key="item.value">{{ item.label }}</Option>
                </Select>
              </div>
              <div class="filter" style="width: 80px;">
                <Button type="primary" icon="ios-search" @click="recordsearch()">查询</Button>
              </div>
              <div class="filter" style="width: 80px;">
                <Button type="success" icon="md-add-circle" @click="Add()">导出</Button>
              </div>
            </div>
          </div>
          <div class="body">
            <Table size="small" hheight="400px" :loading="recordtableloading" @on-current-change="recordhandleRowChange"
              @on-selection-change="recordhandleSelectRow" highlight-row :data="recordtableData"
              :columns="recordtableColumns" class="tableClass">
              <template #action="{ row, index }">
                <Button type="primary" size="small" style="margin-right: 5px" @click="">预览</Button>
                <Button type="primary" size="small" style="margin-right: 5px" @click="">详情</Button>
              </template>
            </Table>
            <Page style="float: right; margin-top: 20px;margin-right: 20px;" :total="total" :current="page"
              @on-change="changePage" show-elevator show-sizer show-total @on-page-size-change="handlePageSize"
              :page-size-opts="[5, 20, 30, 40, 100]">
            </Page>
            <div class="page_fy ">
              <div class="pages">
              </div>
            </div>
          </div>
        </TabPane> -->
      </Tabs>
    </div>
    <Modal
      v-model="modal"
      :title="modal_title"
      :loading="loading"
      :width="700"
    >
      <div class="modal-body">
        <div class="modal-body-left">
          <div
            class="upload"
            @click="unloadfile"
          >
            <img
              class="Unloadimg-Input"
              src="img/shangchuan.png"
              v-if="selectedFileName === ''"
            />
            <span v-if="selectedFileName !== ''">{{ selectedFileName }}</span>
          </div>
          <div style="width: 150px; height:100px; display: flex; justify-content: center; align-items: flex-start; margin-top: 10px;">
            <Button
              type="success"
              @click="removefile"
            >重新上传</Button>
          </div>
        </div>

        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序名称：</label>
              <Input
                size="small"
                v-model="formData.programName"
              ></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序版本：</label>
              <Input
                size="small"
                v-model="formData.version"
              ></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序备注：</label>
              <Input
                size="small"
                v-model="formData.remark"
              ></Input>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <Button
          type="primary"
          v-if="modal_title == '程序新增'"
          :loading="add_button"
          @click="modal_add"
        >添加</Button>
        <Button
          type="primary"
          v-if="modal_title == '上传子程序'"
          :loading="add_button"
          @click="modal_add"
        >保存</Button>
      </template>
    </Modal>
    <Modal
      v-model="modaledite"
      :title="modaledite_title"
      :width="700"
    >
      <div class="modal-body">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序名称：</label>
              <Input
                size="small"
                v-model="formData.programName"
              ></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序版本：</label>
              <Input
                size="small"
                v-model="formData.version"
              ></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序备注：</label>
              <Input
                size="small"
                v-model="formData.remark"
              ></Input>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modaledite = false">取消</Button>
        <Button
          type="primary"
          v-if="modaledite_title == '信息编辑'"
          :loading="edite_button"
          @click="modal_edite"
        >保存</Button>
        <Button
          type="primary"
          v-if="modaledite_title == '程序更新'"
          :loading="edite_button"
          @click="modal_add"
        >保存</Button>
      </template>
    </Modal>
    <Modal
      v-model="modal2"
      :title="modal_title2"
      :loading="loading"
      :width="330"
    >
      <div
        class="modal-body"
        style="height: 150px;"
      >
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门名称：</label>
              <Input
                size="small"
                v-model="addpartment.name"
              ></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门编码：</label>
              <Input
                size="small"
                v-model="addpartment.code"
                placeholder=""
              ></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">部门描述：</label>
              <Input
                size="small"
                v-model="addpartment.remok"
                placeholder=""
              ></Input>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modal2 = false">取消</Button>
        <Button
          type="primary"
          v-if="modal_title2 == '添加部门'"
          :loading="add_button2"
          @click="adddepartment"
        >添加</Button>
        <Button
          type="primary"
          v-if="modal_title2 == '修改部门'"
          :loading="add_button2"
          @click="modifyepartment"
        >保存</Button>
      </template>
    </Modal>
    <Modal
      v-model="previewModalVisible"
      :title="previewModalTitle"
      :loading="previewModalLoading"
      :width="1000"
    >
      <div
        class="modal-body"
        style=" height:500px ;"
      >
        <textarea
          style="width: 100%; height:100% ;"
          v-model="previewCodeData"
          rows="10"
          cols="50"
          @input="adjustTextareaHeight"
        ></textarea>
      </div>
      <template #footer>
        <Button @click="previewModalVisible = false">关闭</Button>
      </template>
    </Modal>
    <Modal
      v-model="detailsModalVisible"
      :title="detailsModalTitle"
      :loading="detailsModalLoading"
      :width="330"
    >
      <div
        class="modal-body"
        style="height: 150px;"
      >
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门名称：</label>
              <Input
                size="small"
                v-model="detailsCodeData.name"
              ></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门编码：</label>
              <Input
                size="small"
                v-model="detailsCodeData.code"
                placeholder=""
              ></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">部门描述：</label>
              <Input
                size="small"
                v-model="detailsCodeData.remok"
                placeholder=""
              ></Input>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="detailsModalVisible = false">关闭</Button>
        <Button
          type="primary"
          v-if="detailsModalTitle == '修改信息'"
          :loading="detailsModalLoading"
          @click="modal_save"
        >保存</Button>
      </template>
    </Modal>
    <Modal
      v-model="compareModalVisible"
      :title="compareModalTitle"
      :loading="compareModalLoading"
      :width="1300"
    >
      <!-- 盒子1 -->
      <div style="width: 100%; height: 600px;">
        <div
          class="page-left"
          style="width: 50%; max-height: 300px;overflow-y: auto;"
        >
          <div
            class="page-data-bodys"
            style="float: left; width: 50%;"
          >
            <Spin
              size="large"
              fix
              :show="treelodingA"
            ></Spin>
            <TreeComponent
              :loading="true"
              :data="TreedataA"
              style="overflow-y: auto;width: 100%;height: 90%;"
              @toggle-expand="programAhandleToggleExpand"
              @select-node="handleSelectNodeA"
            ></TreeComponent>
          </div>
          <div
            class="page-data-bodys"
            style="float: right; width: 50%;"
          >
            <Table
              @on-current-change="handleRowChangeA"
              @on-selection-change="handleSelectRow"
              highlight-row
              :data="dataA"
              row-key="id"
              :columns="dataAtableColumns"
            ></Table>
          </div>
        </div>
        <div
          class="page-left"
          style="width: 50%; max-height: 300px;overflow-y: auto; "
        >
          <div
            class="page-data-bodys"
            style="float: left; width: 50%;"
          >
            <Spin
              size="large"
              fix
              :show="treelodingB"
            ></Spin>
            <TreeComponent
              :loading="true"
              :data="TreedataB"
              style="width: 100%;height: 100%;"
              @toggle-expand="programAhandleToggleExpand"
              @select-node="handleSelectNodeB"
            ></TreeComponent>
          </div>
          <div
            class="page-data-bodys"
            style="float: right; width: 50%;"
          >
            <Table
              @on-current-change="handleRowChangeB"
              @on-selection-change="handleSelectRow"
              highlight-row
              :data="dataB"
              row-key="id"
              :columns="dataBtableColumns"
            ></Table>
          </div>
        </div>
        <!-- 修改为 -->
        <div
          class="page-left"
          style="width: 50%; max-height: 300px; overflow-y: auto;"
        >
          <div class="multiline-text">
            <div
              v-for="(line, index) in previewLinesA"
              :key="'A' + index"
              :class="line.class"
            >{{ line.text }}</div>
          </div>
        </div>
        <div
          class="page-left"
          style="width: 50%; max-height: 300px; overflow-y: auto;"
        >
          <div class="multiline-text">
            <div
              v-for="(line, index) in previewLinesB"
              :key="'B' + index"
              :class="line.class"
            >{{ line.text }}</div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="compareModalVisible = false">取消</Button>
        <Button
          type="primary"
          :loading="compareButtonLoading"
          @click="compareProgram"
        >开始对比</Button>
      </template>
    </Modal>

    <Modal
      v-model="UploadModalVisible"
      :title="UploadModalTitle"
      :loading="uploadButtonLoading"
      :width="700"
    >
      <div style="display: flex;  align-items: center;">
        <div style="width: 7px; height: 18px; background-color: var(--modal-header-bg-color);margin-right: 8px;"></div>
        <span style="color:black;">程序文件信息</span>
      </div>

      <div
        class="modal-body"
        style="width: 100%; height: 150px;"
      >
        <div
          class="modal-body-left"
          style="width:100%;;"
        >
          <div class="modal-body-left-line">
            <div class="modal-filter">
              <label for=""><i>*</i>程序名称：</label>
              <Input
                size="small"
                v-model="this.previewName"
              ></Input>
            </div>
            <div class="modal-body-left-line">
              <div class="modal-filter">
                <label for=""><i>*</i>版本：</label>
                <Input
                  size="small"
                  v-model="this.previewversion"
                ></Input>
              </div>
            </div>
          </div>
          <div class="modal-body-left-line">
          </div>
          <div class="modal-body-left-line">
            <div class="modal-filter">
              <label for=""><i>*</i>备注：</label>
              <Input
                size="small"
                v-model="this.previewremark"
              ></Input>
            </div>
          </div>
        </div>
      </div>
      <div style="display: flex;  align-items: center;">
        <div style="width: 7px; height: 18px; background-color: var(--modal-header-bg-color);margin-right: 8px;"></div>
        <span style="color:black;">程序上传信息(服务器)</span>
      </div>
      <div
        class="page-left"
        style="float: left; width: 100%;"
      >
        <Spin
          size="large"
          fix
          :show="treeloding"
        ></Spin>
        <TreeComponent
          :loading="true"
          :data="uploaddata"
          style="width: 100%;height: 100%;"
          @toggle-expand="UploadhandleToggleExpand"
          @select-node="UploadhandleSelectNode"
        ></TreeComponent>
      </div>
      <template #footer>
        <Button @click="UploadModalVisible = false">取消</Button>
        <Button
          type="primary"
          :loading="uploadButtonLoading"
          @click="UploadProgram"
        >确定</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
import { resolveComponent } from 'vue'
import TreeComponent from '../../components/lmtreenobutton.vue';
import lmtreefiles from '../../components/lmtreefiles.vue';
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
      startTimechangemode: "",
      endTimechangemode: "",
      operateType: '',
      changemodeType: 0,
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
      changetableloading: false,
      previewModalVisible: false, // 预览模态框显示状态
      previewModalTitle: '程序预览', // 预览模态框标题
      previewModalLoading: false, // 预览模态框加载状态
      previewCodeData: '', // 用于存储要展示的数控代码数据
      previewName: '',//程序名称
      machineLocationId: 0,
      previewversion: '',//程序版本
      previewremark: '',//备注
      detailsModalVisible: false,
      detailsModalTitle: '详情',
      detailsModalLoading: false,
      detailsCodeData: [],
      operateTypeMap: {
        // 1: "上传文件信息",
        2: "上传文件到机床",
        // 3: "更新文件信息",
        // 4: "删除文件信息",
        5: "删除机床程序",
        6: "下载机床程序",
        // 7: "更新程序内容",
        // 8: "下载系统程序"
      },
      changeModeType: {
        1: "尺寸改变",
        2: "创建时间改变",
        3: "修改时间改变",
        4: "删除"
      },
      changeModeList: [
        {
          value: '1',
          label: '尺寸改变'
        },
        {
          value: '2',
          label: '创建时间改变'
        },
        {
          value: '3',
          label: '修改时间改变'
        },
        {
          value: '4',
          label: '删除'
        },
      ],
      selectedCity: 'bj',
      cityList: [
        // {
        //   value: '1',
        //   label: '上传文件信息'
        // },
        {
          value: '2',
          label: '上传文件到机床'
        },
        // {
        //   value: '3',
        //   label: '更新文件信息'
        // },
        // {
        //   value: '4',
        //   label: '删除文件信息'
        // },
        {
          value: '5',
          label: '删除机床程序'
        },
        {
          value: '6',
          label: '下载机床程序'
        },
        // {
        //   value: '7',
        //   label: '更新程序内容'
        // },
        // {
        //   value: '8',
        //   label: '下载系统程序'
        // }
      ],
      modalselect: '',
      changetableColumns: [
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
          width: 60,
        },
        {
          title: "程序名称",
          key: "programName",
          align: "center",
          width: 180,
          tree: true,
        },
        {
          title: "程序路径",
          key: "dir",
          align: "center",
          width: 180,
          tree: true,
        },
        {
          title: "文件大小",
          key: "newSize",
          align: "center",
          width: 100,
        },
        {
          title: "变更类型",
          key: "changeMode",
          align: "center",
          width: 110,
          render: (h, params) => {
            const changeMode = params.row.changeMode;
            return h('span', this.changeModeType[changeMode] || "未知操作类型");
          }
        },
        {
          title: "修改时间",
          key: "newFileMotifyTime",
          align: "center",
          width: 180,
        },
        {
          title: "创建时间",
          key: "newFileCreateTime",
          align: "center",
          width: 180,
        },
        {
          title: "设备ID",
          key: "mid",
          align: "center",
          tree: true,
        },
        {
          title: "操作",
          slot: 'action',
          align: "center",
        },
      ],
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
          tree: true,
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
          title: "程序号",
          key: "name",
          align: "center",
          tree: true,
        },
        {
          title: "大小",
          key: "size",
          align: "center",
        },
        {
          title: "修改时间",
          key: "modifyDate",
          align: "center",
          width: "auto",
        },
        {
          title: "创建时间",
          key: "createDate",
          align: "center",
          width: "auto",
        },
        {
          title: "备注",
          key: "comment",
          align: "center",
        },
        {
          title: "操作",
          slot: 'action',
          align: "center",
        },
      ],

      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      subdata: [],
      recordtableData: [],
      changetableData: [],//变更记录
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
      programs: '',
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
      dataAtableColumns: [{
        title: "程序名",
        key: "name",
        align: "center",
        tree: true,
        Width: 100,
      },
      {
        title: "大小",
        key: "size",
        align: "center",
        Width: 100,
      },],
      dataBtableColumns: [{
        title: "程序名",
        key: "name",
        align: "center",
        tree: true,
        Width: 100,
      },
      {
        title: "大小",
        key: "size",
        align: "center",
        Width: 100,
      },],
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
      uploadButtonLoading: false // 对比按钮防抖
    };
  },
  mounted() { },
  created() {
    // this.search();
    this.departmentTree();
    this.GetDepartmentlist();
    this.uploadtmentTree();
  },
  methods: {

    changges(e) {
      this.operateType = e.value;
      //console.log(e);
    },
    changemodes(e) {
      this.changemodeType = e.value;
      //console.log(e);
    },
    handleClear() {

    },
    //删除
    removes(row) {
      this.$axiosgher
        .post("iotDnc/v1/DncFileInfo/ProcedureDeleteButton", {})
        .then((response) => {

          this.$Modal.confirm({
            title: "提示",
            content: "<p>您确认要删除这条数据吗？</p>",
            loading: true,
            onOk: () => {
              var data = {
                mid: this.LocationId,
                programName: row.name,
              };

              this.$axiosgher
                .get("iotDnc/v1/DncDelete/db_program_cnc/delete", { params: data })
                .then((response) => {
                  if (response.data.code === 1) {
                    this.$Message.success("删除成功！");
                    this.handleSelectNode(row);
                    this.tableRow = [];
                  }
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

    //预览
    preview(row) {
      console.log("测试");

      this.$axiosgher
        .post("iotDnc/v1/DncFileInfo/ProcedurePreviewButton", {})
        .then((response) => {
          var data = {
            mid: this.LocationId,
            programName: row.name,
          };
          //console.log(row, "预览数据");
          this.$axiosgher
            .get("iotDnc/v1/DncDownload/cnc_program_file/download", { params: data })
            .then((response) => {
              //console.log(response.data, "预览数据");
              if (response.data.code === 1) {
                // 如果不是链接，直接赋值
                this.previewCodeData = response.data.data;
                this.previewModalVisible = true;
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
      this.formData.mainid = row.id;
      this.modal = true;
      this.modal_title = "上传子程序";
    },
    //对比
    compare(row) {
      this.$axiosgher
        .post("iotDnc/v1/DncFileInfo/ProcedureContrastdButton", {})
        .then((response) => {
          this.previewCodeDataA = "";
          this.previewCodeDataB = "";
          this.previewLinesA = []; // 清空旧数据
          this.previewLinesB = []; // 清空旧数据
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

      //console.log(row, "edit");

      this.formData.programName = row.programName,
        this.formData.version = row.version,
        this.formData.remark = row.remark,
        this.formData.dncProgramInfoId = row.id,
        this.modaledite_title = '信息编辑'; // 显式设置标题为 '修改信息'
      this.modaledite = true;
    },
    programupload(row) {



      this.$axiosgher
        .post("iotDnc/v1/DncFileInfo/ProcedureUploadButton", {})
        .then((response) => {
          var data = {
            mid: this.LocationId,
            programName: row.name,
          };

          this.$axiosgher
            .get("iotDnc/v1/DncDownload/cnc_program_file/download", { params: data })
            .then((response) => {

              if (response.data.code === 1) {
                // 如果不是链接，直接赋值
                this.previewCodeData = response.data.data;
                this.previewName = row.name;
              }
            })
            .catch((error) => { })
            .finally(() => {
              this.UploadModalTitle = '程序上传';
              this.UploadModalVisible = true;
            });

        })
        .catch((error) => { })
        .finally(() => {

        });



    },

    //下载
    //下载
    download(row) {
      this.$axiosgher
        .post("iotDnc/v1/DncFileInfo/ProcedureDownloadButton", {})
        .then((response) => {

          var data = {
            mid: this.LocationId,
            programName: row.name,
          };


          this.$axiosgher
            .get("iotDnc/v1/DncDownload/cnc_program_file/download", { params: data })
            .then((response) => {
              //console.log(response.data, "预览数据");
              if (response.data.code === 1) {
                // 检查 response.data.data 是否为字符串
                if (typeof response.data.data === "string") {
                  // 创建一个 Blob 对象，将字符串内容作为文件内容
                  const blob = new Blob([response.data.data], { type: "text/plain" }); // 假设文件是文本格式
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = row.name || "download.txt"; // 设置文件名
                  a.click();
                  window.URL.revokeObjectURL(url);
                }
              } else {
                //console.error("下载失败:", response.data.message || "未知错误");
              }
            })
            .catch((error) => {
              //console.error("下载出错:", error);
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
      //console.log(value);

      this.departmentSearch = value;
      //console.log(this.departmentSearch);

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
      //console.log('节点展开/收起:', node);
    },
    // 处理节点展开/收起事件
    programAhandleToggleExpand(node) {
      //console.log('节点展开/收起:', node);
    },
    // 处理节点展开/收起事件
    UploadhandleToggleExpand(node) {
      //console.log('节点展开/收起:', node);
    },
    programBhandleToggleExpand(node) {
      //console.log('节点展开/收起:', node);
    },
    programhandleToggleExpand(node) {
      //console.log('节点展开/收起:', node);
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

      //console.log(node);
      this.addpartment.id = node.id;
      this.addpartment.code = node.code;
      this.addpartment.remok = node.remok;
      this.addpartment.name = node.name;
      this.modal2 = true;
      this.modal_title2 = '修改部门';
    },
    // 处理删除节点事件
    handleDeleteNode(node) {
      //console.log('删除', node);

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
      console.log('选中节点66:', node);
      this.selectnode = node;
      this.LocationId = Math.abs(node.key);
      this.machineLocationId = node.id;
      var midval = Math.abs(node.key);
      var data = {
        mid: midval,
      };
      //console.log('选中节点9:', midval);
      this.$axiosgher
        .get("iotDnc/v1/DncFileInfo/db_program_cnc/get",
          { params: data }
        )
        .then((response) => {
          //console.log(JSON.stringify(response.data.data), "数据源");
          this.tableData = response.data.data;
          this.pagesize = 5;
          this.total = response.data.length;
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button2 = false;
        });
    },
    handleSelectNodeA(node) {
      //console.log('选中节点A:', node);
      this.LocationIdA = node.id;
      var midval = Math.abs(node.key);
      var data = {
        mid: midval,
      };
      //console.log('选中节点A:', node.id);
      this.$axiosgher
        .get("iotDnc/v1/DncFileInfo/db_program_cnc/get",
          { params: data }
        )
        .then((response) => {
          //console.log(JSON.stringify(response.data.data), "数据源A");
          this.dataA = response.data.data;
        })
        .catch((error) => {
          this.treelodingA = false;
        })
        .finally(() => {
          this.treelodingA = false;
        });
    },
    handleSelectNodeB(node) {
      //console.log('选中节点B:', node);
      this.LocationIdB = node.id;
      var midval = Math.abs(node.key);
      var data = {
        mid: midval,
      };
      //console.log('选中节点B:', node.id);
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
    },

    UploadhandleSelectNode(node) {
      //console.log('程序上传选中节点:', node);
      // this.datamid = node.key;
      // this.midname = node.title;
      this.machineLocationId = node.id;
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

    filterTreeData(data) {
  // 递归处理每个节点
  const filterChildren = (nodes) => {
    if (!nodes || nodes.length === 0) return [];
    
    return nodes.map(node => {
      // 复制节点（避免修改原数据）
      const newNode = { ...node };
      
      // 处理子节点：如果是三级节点（父节点的父节点存在），则筛选key为负数的
      // 一级节点pid=0，二级节点pid为一级key，三级节点pid为二级key
      const isThirdLevel = node.pid !== 0 && data.some(root => root.children?.some(second => second.key === node.pid));
      
      if (isThirdLevel) {
        // 三级节点：只保留key为负数的
        return newNode.key < 0 ? newNode : null;
      } else {
        // 非三级节点：递归处理子节点，并过滤掉null（被筛选掉的节点）
        newNode.children = filterChildren(newNode.children).filter(Boolean);
        return newNode;
      }
    }).filter(Boolean); // 过滤掉被筛选掉的节点（null）
  };
  
  // 启动递归处理
  return filterChildren(data);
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
        .get("iotMdc/v1/MachineLocation/GetTreeListWithMachines")
        .then((response) => {
          //console.log(response.data, "测试");
          this.data = this.filterTreeData(response.data);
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
        .get("iotMdc/v1/MachineLocation/GetTreeList")
        .then((response) => {
          //console.log(response.data, "测试");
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
      this.treelodingA = true;
      this.$axiosgher
        .get("iotMdc/v1/MachineLocation/GetTreeListWithMachines")
        .then((response) => {
          //console.log(response.data, "测试");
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
      this.treelodingB = true;
      this.$axiosgher
        .get("iotMdc/v1/MachineLocation/GetTreeListWithMachines")
        .then((response) => {
          //console.log(response.data, "测试");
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

    selectimechangemode(value) {
      this.startTimechangemode = value[0]; // 开始时间
      this.endTimechangemode = value[1]; // 结束时间
    },

    append(data) {
      //console.log('增加节点', data);
    },
    remove(root, node, data) {
      //console.log('删除节点:', data);
    },
    // 添加修改方法
    modify(data) {
      // 这里可以实现具体的修改逻辑，例如弹出修改框等
      //console.log('修改节点:', data);
    },
    //查询
    search() {
      this.tableloading = true;
      var data = {
        StartTime: this.startTime,
        EndTime: this.endTime,
        UserName: this.seachInput.username,
        LocationId: this.machineLocationId,
        page: this.page,
        pagesize: this.pagesize,
      };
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
    changesearch() {
      this.changetableloading = true;
      var datachengs = {
        StartTime: this.startTimechangemode,
        EndTime: this.endTimechangemode,
        ProgramName: this.programs,
        ChangeMode: this.changemodeType,
        page: this.page,
        pagesize: this.pagesize,
      };

      this.$axiosgher
        .post("iotDnc/v1/DncBackup/monitor_record/get", datachengs)
        .then((response) => {
          if (response.data.code === 1) {
            this.changetableData = response.data.data.data;
            this.total = response.data.data.total;
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.changetableloading = false;
        });
    },
    //加载查询
    recordsearch() {
      this.recordtableloading = true;
      var data = {
        page: this.page,
        pagesize: this.pagesize,
        CheckType: 2,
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
      //console.log(this.modal_title, "窗体名称");
      if (this.modal_title == "上传子程序") {
        this.add_button = true;
        const formData = new FormData();
        //console.log(this.selectedFile);
        if (this.selectedFile) {
          formData.append('file', this.selectedFile);
        }
        formData.append('programName', this.formData.programName);
        formData.append('version', this.formData.version);
        formData.append('remark', this.formData.remark);
        formData.append('mainid', this.formData.mainid);
        //console.log(formData, "添加子程序数据");
        //console.log(JSON.stringify(this.selectedFile), "文件数据");
        this.$axiosgher
          .post("iotDnc/v1/DncUpload/db_sub_info/add", formData)
          .then((response) => {
            if (response.data.ret === 1) {
              this.$Message.success("子程序新增成功！");
              this.tableRow = [];
            }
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
        //console.log(this.selectedFile);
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
        //console.log(formData, "添加数据");
        //console.log(JSON.stringify(this.selectedFile), "文件数据");
        this.$axiosgher
          .post("iotDnc/v1/DncUpload/db_main_info/add", formData)
          .then((response) => {
            if (response.data.ret === 1) {
              this.$Message.success("新增成功！");
              this.tableRow = [];
            }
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
          if (response.data.code === 1) {
            this.$Message.success("修改成功！");
            this.modaledite = false;
            this.search();
            this.formData = {
              Remark: "",
              Version: "",
              ProgramName: "",
              DncProgramInfoId: 0,
            };
            this.tableRow = [];
          }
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
      this.tableRow = row;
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
    },

    handleRowChangeB(row) {
      this.tableRow = row;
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
    },
    recordhandleRowChange(row) {
      this.recordtableRow = row;

    },
    // 选择页数的点击事件
    changePage(value) {
      this.page = value;
      this.recordsearch();
    },
    changePage1(value) {
      this.page = value;
      this.changesearch();
    },
    changePage2(value) {
      this.page = value;
      this.handleSelectNode();
    },
    //选择最多显示数量的事件
    handlePageSize(value) {
      this.pagesize = value;
      if (this.pagesize > 10) {
        this.tableheight = 630;
      } else {
        this.tableheight = 450;
      }
      this.recordsearch();
    },
    handlePageSize1(value) {
      this.pagesize = value;
      if (this.pagesize > 10) {
        this.tableheight = 630;
      } else {
        this.tableheight = 450;
      }
      this.changesearch();
    },
    handlePageSize2(value) {
      this.pagesize = value;
      if (this.pagesize > 10) {
        this.tableheight = 630;
      } else {
        this.tableheight = 450;
      }
      this.handleSelectNode();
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
            //console.log("上传进度：" + percentComplete.toFixed(2) + "%");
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
        //console.log("上传");
        var file = this.files[0];
        if (file) {
          _this.selectedFile = file;
          _this.selectedFileName = file.name; // 保存文件名到变量
          //console.log(_this.selectedFileName, '上传的文件名');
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

      // 分割文本为行数组（兼容不同换行符）
      const linesA = this.previewCodeDataA.split(/\r?\n/);
      const linesB = this.previewCodeDataB.split(/\r?\n/);

      // 获取最大行数
      const maxLength = Math.max(linesA.length, linesB.length);

      // 生成带标记的行数据
      this.previewLinesA = [];
      this.previewLinesB = [];

      for (let i = 0; i < maxLength; i++) {
        const lineA = linesA[i] || '';
        const lineB = linesB[i] || '';

        // 判断行是否不同（忽略前后空格）
        const isDiff = lineA.trim() !== lineB.trim();

        this.previewLinesA.push({
          text: lineA,
          class: isDiff ? 'diff-line' : ''
        });

        this.previewLinesB.push({
          text: lineB,
          class: isDiff ? 'diff-line' : ''
        });
      }

      this.compareButtonLoading = false;
    },
    UploadProgram() {
      this.uploadButtonLoading = true;
      // 创建一个 Blob 对象，将字符串数据作为文件内容
      const blob = new Blob([this.previewCodeData], { type: "text/plain" });
      const file = new File([blob], this.previewName, { type: "text/plain" });
      const formData = new FormData();
      formData.append('file', file);
      formData.append('programName', this.previewName);
      formData.append('version', this.previewversion);
      formData.append('remark', this.previewremark);
      if (this.machineLocationId == 0) {
        this.$Message.success("请选择对应工序后进行添加！");
        return;
      }
      formData.append('machineLocationId', this.machineLocationId);
      //console.log(formData, "上传数据");
      //console.log(JSON.stringify(this.selectedFile), "文件数据");
      this.$axiosgher
        .post("iotDnc/v1/DncUpload/db_main_info/add", formData)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("上传成功！");
            this.tableRow = [];
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.previewCodeData = '';
          this.previewName = '';
          this.previewversion = '';
          this.previewremark = '';
          this.uploadButtonLoading = false;
          this.UploadModalVisible = false;
          this.handleSelectNode(this.selectnode)
        });
    }
  },
  computed: {
    tableHeight() {
      return this.pagesize > 10 ? this.tableheight : undefined;
    },
  },
};
</script>

<style lang="less" scoped>
.page {
  // float: left;
  overflow: hidden;
  // overflow: auto;
  height: 95%;

  .header {
    min-height: 50px;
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
    padding-bottom: 80px;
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
  width: 79%;

  // border: 1px solid #e8eaec;
  height: 100%;
  background-color: #ffffff;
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

.multiline-text {
  white-space: pre-wrap;
  /* 保留所有空格和换行 */
  word-break: break-all;
  font-family: monospace;
  /* 等宽字体更整齐 */
  white-space: pre-line;
  /* 保留换行符并允许自动换行 */
  overflow-y: auto;
  /* 垂直方向上自动显示滚动条 */
  max-height: 30em;
  /* 根据字体大小和行高设置最大高度，例如 3 行 */
  padding: 10px;
  /* 添加一些内边距 */
  border: 1px solid #ccc;
  /* 添加边框，便于查看 */
}

.page-left {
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