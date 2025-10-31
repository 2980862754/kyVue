<template>
  <div class="page">
    <div class="header_base">
      <!-- 核心查询区域 -->
      <div class="Seach-Line">
        <div class="filter_base">
          <label for="">产线：</label>
          <Select size="small" filterable clearable v-model="selectedLocationId" @on-change="handleLocationChange">
            <Option v-for="option in locationList" :value="option.id" :key="option.id">{{ option.locationName }}
            </Option>
          </Select>
        </div>
        <div class="filter_base" v-if="selectedLocationId">
          <label style="width: 100px;" for="">当前绑定工单：</label>
          <Input size="small" v-model="currentWorkOrder" disabled placeholder="暂无绑定工单"></Input>
        </div>
        <div class="filter_base" v-if="selectedLocationId">
          <label for="">切换工单：</label>
          <Select size="small" filterable v-model="newWorkOrderNumber">
            <Option v-for="option in workOrderList" :value="option.workOrderNumber" :key="option.id">{{
              option.workOrderNumber }}</Option>
          </Select>
        </div>
      </div>

      <!-- 功能按钮区域 -->
      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="getBindInfo()">查询绑定信息</Button>
          <Button type="success" icon="md-refresh" @click="switchWorkOrder()" :loading="switchLoading">切换工单</Button>
          <Button type="warning" icon="md-add-circle" @click="initAddBind()">新增绑定</Button>
          <Button type="error" icon="md-close-circle" @click="deleteBind()" :loading="deleteLoading">解除绑定</Button>
        </div>
      </div>
    </div>

    <!-- 数据展示区域 -->
    <div class="body_base" ref="bodyBase">
      <div style="width: 100%;overflow: auto;">
        <Table :height="tableHeight" size="small" :loading="tableloading" @on-current-change="handleRowChange"
          @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
          class="tableClass"></Table>
      </div>
      <div class="page_paging" ref="pagePaging">
        <div class="pages">
          <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
        </div>
      </div>
    </div>

    <!-- 新增/编辑绑定弹窗 -->
    <Modal v-model="modal" :title="modal_title" :loading="modalLoading" :width="500">
      <div class="modal-body">
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for=""><i>*</i>产线：</label>
            <div class="modal-Inputs">
              <Select size="small" filterable v-model="formData.locationId" disabled>
                <Option v-for="option in locationList" :value="option.id" :key="option.id">{{ option.locationName }}
                </Option>
              </Select>
            </div>
          </div>
        </div>
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for=""><i>*</i>工单：</label>
            <div class="modal-Inputs">
              <Select size="small" filterable v-model="formData.workOrderNumber">
                <Option v-for="option in workOrderList" :value="option.workOrderNumber" :key="option.id">{{
                  option.workOrderNumber }}</Option>
              </Select>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="modal = false">取消</Button>
        <Button type="primary" :loading="submitLoading" @click="submitBind">确认提交</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
export default {
  data() {
    return {
      // 基础配置
      baseurl: this.$axios.defaults.baseURL,
      modal: false,
      modal_title: "新增绑定",
      modalLoading: false,
      submitLoading: false,
      switchLoading: false,
      deleteLoading: false,
      tableloading: false,

      // 表格配置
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
          width: 80,
        },
        {
          title: "产线ID",
          key: "locationId",
          align: "center",
          width: 100,
        },
        {
          title: "产线名称",
          key: "locationName",
          align: "center",
          width: 150,
        },
        {
          title: "生产单号",
          key: "workOrderNumber",
          align: "center",
          width: 180,
        },
        {
          title: "创建人",
          key: "createName",
          align: "center",
          width: 120,
        },
        {
          title: "工单状态",
          key: "orderStatus",
          align: "center",
          width: 120,
          render: (h, params) => {
            const statusMap = { 1: '生产中', 2: '未生产', 3: '已完成' };
            return h("span", statusMap[params.row.orderStatus] || "未知");
          }
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "left",
          minWidth: 180,
          
        }

      ],
      tableData: [],
      total: 0,
      page: 1,
      pagesize: 10,
      tableHeight: 0,
      tableRow: [], // 当前选中行
      tablecheckRow: [], // 多选选中行

      // 业务数据
      locationList: [], // 产线列表
      workOrderList: [], // 工单列表
      selectedLocationId: "", // 选中的产线ID
      currentWorkOrder: "", // 当前绑定的工单
      newWorkOrderNumber: "", // 要切换的工单

      // 表单数据
      formData: {
        id: 0,
        locationId: "",
        workOrderNumber: "",
        status: 1
      }
    };
  },
  mounted() {
    // 初始化表格高度
    this.calculateTableHeight();
    // 加载基础数据
    this.loadBaseData();
  },
  created() {
    // 初始化查询绑定列表
    this.getBindList();
  },
  methods: {
    // 计算表格高度
    calculateTableHeight() {
      this.$nextTick(() => {
        const bodyBase = this.$refs.bodyBase;
        const pagePaging = this.$refs.pagePaging;
        if (!bodyBase || !pagePaging) return;

        // 计算容器高度
        const bodyBaseHeight = bodyBase.offsetHeight;
        const bodyBaseStyle = window.getComputedStyle(bodyBase);
        const bodyBasePadding = parseInt(bodyBaseStyle.paddingTop) + parseInt(bodyBaseStyle.paddingBottom) || 0;

        // 计算分页高度
        const pagePagingHeight = pagePaging.offsetHeight;
        const pagePagingStyle = window.getComputedStyle(pagePaging);
        const pagePagingMargin = parseInt(pagePagingStyle.marginTop) + parseInt(pagePagingStyle.marginBottom) || 0;
        const pagePagingTotalHeight = pagePagingHeight + pagePagingMargin;

        // 设置表格高度
        this.tableHeight = bodyBaseHeight - pagePagingTotalHeight - bodyBasePadding;
        this.tableHeight = this.tableHeight < 100 ? 100 : this.tableHeight;
      });
    },

    // 加载基础数据（产线列表、工单列表）
    loadBaseData() {
      // 加载产线列表
      this.$axios.post("api/qmsWorkOrderBindLocation/GetLocationList")
        .then(res => {
          if (res.data.ret === 1) {
            this.locationList = res.data.data;
          }
        });

      // 加载工单列表（只显示有效工单）
      this.$axios.post("api/qmsWorkOrderBindLocation/GetWorkOrderList")
        .then(res => {
          if (res.data.ret === 1) {
            this.workOrderList = res.data.data;
          }
        });
    },

    // 获取绑定列表
    getBindList() {
      this.tableloading = true;
      const data = {
        page: this.page,
        pageSize: this.pagesize,
        locationId: this.selectedLocationId || 0
      };

      this.$axios.post("api/qmsWorkOrderBindLocation/GetList", data)
        .then(res => {
          if (res.data.ret === 1) {
            this.tableData = res.data.data.result;
            this.total = res.data.data.total;
          }
        })
        .finally(() => {
          this.tableloading = false;
        });
    },

    // 获取选中产线的绑定信息
    getBindInfo() {
      if (!this.selectedLocationId) {
        this.$Message.warning("请先选择产线");
        return;
      }

      this.tableloading = true;
      this.$axios.post("api/qmsWorkOrderBindLocation/GetBindInfo", { locationId: this.selectedLocationId })
        .then(res => {
          if (res.data.ret === 1) {
            const bindInfo = res.data.data;
            this.currentWorkOrder = bindInfo ? bindInfo.workOrderNumber : "";
            // 回显到表单
            if (bindInfo) {
              this.formData.id = bindInfo.id;
              this.formData.locationId = bindInfo.locationId;
              this.formData.workOrderNumber = bindInfo.workOrderNumber;
            } else {
              this.formData.id = 0;
              this.formData.workOrderNumber = "";
            }
          }
        })
        .finally(() => {
          this.tableloading = false;
        });
    },

    // 产线选择变更事件
    handleLocationChange() {
      this.currentWorkOrder = "";
      this.newWorkOrderNumber = "";
      this.getBindInfo();
      // 重新查询列表
      this.page = 1;
      this.getBindList();
    },

    // 切换工单
    switchWorkOrder() {
      if (!this.selectedLocationId) {
        this.$Message.warning("请先选择产线");
        return;
      }
      if (!this.newWorkOrderNumber) {
        this.$Message.warning("请选择要切换的工单");
        return;
      }
      if (this.currentWorkOrder === this.newWorkOrderNumber) {
        this.$Message.warning("当前已是该工单，无需切换");
        return;
      }

      this.switchLoading = true;
      const data = {
        locationId: this.selectedLocationId,
        workOrderNumber: this.newWorkOrderNumber
      };

      this.$axios.post("api/qmsWorkOrderBindLocation/SwitchWorkOrder", data)
        .then(res => {
          if (res.data.ret === 1) {
            this.$Message.success("工单切换成功");
            this.currentWorkOrder = this.newWorkOrderNumber;
            this.getBindList();
          }
        })
        .finally(() => {
          this.switchLoading = false;
        });
    },

    // 初始化新增绑定
    initAddBind() {
      if (!this.selectedLocationId) {
        this.$Message.warning("请先选择产线");
        return;
      }

      // 检查是否已存在绑定
      this.$axios.post("api/qmsWorkOrderBindLocation/GetBindInfo", { locationId: this.selectedLocationId })
        .then(res => {
          if (res.data.ret === 1 && res.data.data) {
            this.$Message.warning("该产线已存在绑定工单，请先解除绑定或切换工单");
            return;
          }

          // 初始化表单
          this.modal_title = "新增绑定";
          this.formData = {
            id: 0,
            locationId: this.selectedLocationId,
            workOrderNumber: "",
            status: 1
          };
          this.modal = true;
        });
    },

    // 提交绑定（新增/编辑）
    submitBind() {
      if (!this.formData.locationId) {
        this.$Message.warning("请选择产线");
        return;
      }
      if (!this.formData.workOrderNumber) {
        this.$Message.warning("请选择工单");
        return;
      }

      this.submitLoading = true;
      const url = this.formData.id ? "api/qmsWorkOrderBindLocation/Edite" : "api/qmsWorkOrderBindLocation/Add";

      this.$axios.post(url, this.formData)
        .then(res => {
          if (res.data.ret === 1) {
            this.$Message.success(this.formData.id ? "绑定修改成功" : "绑定新增成功");
            this.modal = false;
            this.getBindList();
            this.getBindInfo();
          }
        })
        .finally(() => {
          this.submitLoading = false;
        });
    },

    // 解除绑定
    deleteBind() {
      if (!this.selectedLocationId) {
        this.$Message.warning("请先选择产线");
        return;
      }
      if (!this.currentWorkOrder) {
        this.$Message.warning("该产线暂无绑定工单");
        return;
      }

      this.$Modal.confirm({
        title: "提示",
        content: "<p>确认要解除该产线的工单绑定吗？</p>",
        onOk: () => {
          this.deleteLoading = true;
          this.$axios.post("api/qmsWorkOrderBindLocation/Delete", { locationId: this.selectedLocationId })
            .then(res => {
              if (res.data.ret === 1) {
                this.$Message.success("绑定解除成功");
                this.currentWorkOrder = "";
                this.formData.workOrderNumber = "";
                this.getBindList();
              }
            })
            .finally(() => {
              this.deleteLoading = false;
              this.$Modal.remove();
            });
        }
      });
    },

    // 表格行选择事件
    handleRowChange(row) {
      this.tableRow = row;
      if (row) {
        this.selectedLocationId = row.locationId;
        this.currentWorkOrder = row.workOrderNumber;
        this.formData = {
          id: row.id,
          locationId: row.locationId,
          workOrderNumber: row.workOrderNumber,
          status: row.status
        };
      }
    },

    // 表格多选事件
    handleSelectRow(row) {
      this.tablecheckRow = row;
    },

    // 页码变更事件
    changePage(value) {
      this.page = value;
      this.getBindList();
    },

    // 每页条数变更事件
    handlePageSize(value) {
      this.pagesize = value;
      this.page = 1;
      this.getBindList();
    }
  }
};
</script>

<style lang="less" scoped>
.page {
  padding: 16px;
}

.header_base {
  margin-bottom: 16px;
}

.Seach-Line {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.filter_base {
  display: flex;
  align-items: center;
  gap: 8px;

  label {
    font-size: 14px;
    color: #666;
    width: 80px;
    text-align: right;
  }

  .ivu-select,
  .ivu-input {
    width: 220px;
  }
}

.Button-Line {
  margin-top: 8px;

  .filter-button {
    display: flex;
    gap: 8px;
  }
}

.body_base {
  min-height: 400px;

  .tableClass {
    width: 100%;
  }
}

.page_paging {
  margin-top: 12px;
  text-align: right;

  .pages {
    display: inline-block;
  }
}

.modal-body {
  padding: 16px;

  .modal-body-line {
    margin-bottom: 16px;
    display: flex;
    align-items: center;
  }

  .modal-filter {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;

    label {
      font-size: 14px;
      color: #666;
      width: 80px;
      text-align: right;

      i {
        color: #ff4d4f;
      }
    }

    .modal-Inputs {
      flex: 1;

      .ivu-select,
      .ivu-input {
        width: 100%;
        max-width: 300px;
      }
    }
  }
}
</style>