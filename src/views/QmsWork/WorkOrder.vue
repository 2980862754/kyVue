<template>
  <div class="page">
    <!-- 头部查询区域 -->
    <div class="header_base">
      <!-- 基础查询条件 -->
      <div class="Seach-Line">
        <div class="filter_base">
          <label>厂区：</label>
          <Cascader size="small" v-model="seachInput.locationId" change-on-select :data="device_location_tree_menu">
          </Cascader>
        </div>
        <div class="filter_base">
          <label for="">生产单号：</label>
          <Input size="small" clearable v-model.number="seachInput.workOrderNumber" placeholder="请输入生产单号"></Input>
        </div>
        <div class="filter_base">
          <label for="">订单状态：</label>
          <Select size="small" clearable v-model="seachInput.orderStatus">
            <Option :value="1">生产中</Option>
            <Option :value="2">未生产</Option>
            <Option :value="3">已完成</Option>
          </Select>
        </div>




        <div class="filterTime_base">
          <label for="">创建日期：</label>
          <DatePicker style="width: 280px;" size="small" id="日期" type="datetimerange" :value="DateRg" confirm transfer
            placeholder="选择日期范围" format="yyyy-MM-dd HH:mm:ss" @on-change="selectime"></DatePicker>
        </div>
      </div>

      <!-- 更多查询条件（折叠/展开） -->
      <!-- <div class="Seach-Line" v-if="collapseState">
        <div class="filter_base">
          <label for="">版本号：</label>
          <Input size="small" clearable v-model="seachInput.versionNumber" placeholder="请输入版本号"></Input>
        </div>
        <div class="filter_base">
          <label for="">计划生产数量：</label>
          <InputNumber size="small" v-model.number="seachInput.plannedProductionQuantity" min="0" placeholder="请输入数量">
          </InputNumber>
        </div>
        <div class="filter_base">
          <label for="">生产数量：</label>
          <InputNumber size="small" v-model.number="seachInput.productionQuantity" min="0" placeholder="请输入数量">
          </InputNumber>
        </div>
      </div> -->

      <!-- 功能按钮区域 -->
      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
          <!-- <Button class="expand-collapse-btn" type="primary" :icon="collapseState ? 'ios-arrow-up' : 'ios-arrow-down'"
            @click="collapseState = !collapseState">
            {{ collapseState ? '收起' : '更多条件' }}
          </Button> -->
        </div>
      </div>
    </div>

    <!-- 表格展示区域 -->
    <div class="body_base" ref="bodyBase">
      <div style="width: 100%;overflow: auto;">
        <Table :height="tableHeight" size="small" :loading="tableloading" @on-current-change="handleRowChange"
          @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
          class="tableClass"></Table>
      </div>

      <!-- 分页区域 -->
      <div class="page_paging" ref="pagePaging">
        <div class="pages">
          <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
        </div>
      </div>
    </div>

    <!-- 新增/修改弹窗（生产单号字段添加disabled属性锁定） -->
    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="430">
      <div class="modal-body" style="height: 180px;">

        <div class="modal-body-line">
          <div class="modal-filter">
            <label for="">生产单号：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model.number="formData.workOrderNumber" placeholder="为空的话系统自动生成"
                :disabled="modal_title === '修改'"></Input>
            </div>
          </div>
        </div>
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for=""><i>*</i>生产数量：</label>
            <div class="modal-Inputs">
              <InputNumber style="width: 145px;" size="small" v-model.number="formData.plannedProductionQuantity"
                min="1" placeholder="请输入计划数量"></InputNumber>
            </div>
          </div>
        </div>
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for="">版本号：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.versionNumber" placeholder="请输入版本号"></Input>
            </div>
          </div>
        </div>


        <div class="modal-body-line">
          <div class="modal-filter">
            <label for=""><i>*</i>选择产品：</label>
            <div class="modal-Inputs">
              <Select filterable size="small" v-model="formData.productSn">
                <Option v-for="product, index in productList" :key="product.id" :value="product.productSn">{{
                  product.productName }}
                </Option>
              </Select>
            </div>
          </div>

        </div>
      </div>

      <!-- 弹窗底部按钮 -->
      <template #footer>
        <Button @click="modal = false">取消</Button>
        <Button type="primary" v-if="modal_title == '添加'" :loading="add_button" @click="modal_add">添加</Button>
        <Button type="primary" v-if="modal_title == '修改'" :loading="add_button" @click="modal_save">保存</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
export default {
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      modal: false, // 弹窗显示状态
      modal_title: "", // 弹窗标题（添加/修改）
      add_button: false, // 按钮防抖（防止重复点击）
      tableloading: false, // 表格加载状态
      start_time: "", // 开始时间（查询条件）
      end_time: "", // 结束时间（查询条件）
      page: 1, // 当前页码
      pagesize: 10, // 每页条数
      total: 0, // 总数据量
      tableData: [], // 表格数据
      tablecheckRow: [], // 表格多选选中数据
      tableRow: {}, // 表格当前选中行数据
      collapseState: false, // 更多条件折叠状态
      DateRg: [], // 日期范围初始值
      tableHeight: 0, // 表格动态高度
      device_location_tree_menu: [],
      // 查询条件（保留订单状态用于查询，仅删除添加/修改中的该字段）
      seachInput: {
        orderStatus: "",
        workOrderNumber: "",
        locationId: [],

      },

      // 表单数据（已删除orderStatus字段）
      formData: {
        id: 0,
        plannedProductionQuantity: 0,
        workOrderNumber: "",
        versionNumber: "",
        productSn:"",
      },

      // 表格列配置（保留订单状态展示，仅删除添加/修改中的该字段）
      tableColumns: [
        {
          type: "index2",
          title: "序号",
          key: "xuhao",
          align: "center",
          render: (h, params) => {
            return h("span", params.index + (this.page - 1) * this.pagesize + 1);
          },
          width: 80
        },
        {
          title: "订单状态",
          key: "orderStatus",
          align: "center",
          render: (h, params) => {
            // 渲染订单状态文字
            const statusMap = { 1: "生产中", 2: "未生产", 3: "已完成" };
            return h("span", statusMap[params.row.orderStatus] || "未开始");
          },
          width: 120
        },
        {
          title: "生产单号",
          key: "workOrderNumber",
          align: "center",
          width: 180
        },
        {
          title: "产线",
          key: "locationName",
          align: "center",
          width: 100
        },
        {
          title: "计划生产数量",
          key: "plannedProductionQuantity",
          align: "center",
          width: 140
        },
        {
          title: "生产数量",
          key: "productionQuantity",
          align: "center",
          width: 120
        },
           {
          title: "产品",
          key: "product_name",
          align: "center",
          width: 180
        },
        {
          title: "版本号",
          key: "versionNumber",
          align: "center",
          width: 140
        },
        {
          title: "创建人",
          key: "createName",
          align: "center",
          width: 120
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "center",
          minWidth: 180
        }
      ],
      productList:[]
      
    };
  },

  // 页面创建时执行查询
  created() {
    this.search();
    this.device_location_tree_data();
    this.GetproductList();
  },

  // 页面挂载后计算表格高度
  mounted() {
    this.calculateTableHeight();
    // 窗口大小变化时重新计算表格高度
    window.addEventListener("resize", this.calculateTableHeight);
  },

  // 页面销毁时移除事件监听
  beforeDestroy() {
    window.removeEventListener("resize", this.calculateTableHeight);
  },

  methods: {
    GetproductList() {
      this.$axios
        .get("api/qms_work_order_task/GetProduct", )
        .then((response) => {
          if (response.data.ret === 1) {
            // console.log(response.data.data);
            this.productList = response.data.data;
            

          }
        })
        .finally(() => {
       
        });
    },
    device_location_tree_data() {
      this.$axiosgher.get("iotMdc/v1/MachineLocation/GetTreeListTwo")
        .then((response) => {
          this.device_location_tree_menu = response.data;
        })
        .catch((error) => { })
        .finally(() => { });
    },
    /**
     * 计算表格动态高度
     */
    calculateTableHeight() {
      this.$nextTick(() => {
        const bodyBase = this.$refs.bodyBase;
        const pagePaging = this.$refs.pagePaging;
        if (!bodyBase || !pagePaging) return;

        // 计算容器高度（含内边距）
        const bodyBaseHeight = bodyBase.offsetHeight;
        const bodyBaseStyle = window.getComputedStyle(bodyBase);
        const bodyBasePadding = parseInt(bodyBaseStyle.paddingTop) + parseInt(bodyBaseStyle.paddingBottom) || 0;

        // 计算分页区域高度（含外边距）
        const pagePagingHeight = pagePaging.offsetHeight;
        const pagePagingStyle = window.getComputedStyle(pagePaging);
        const pagePagingMargin = parseInt(pagePagingStyle.marginTop) + parseInt(pagePagingStyle.marginBottom) || 0;
        const pagePagingTotalHeight = pagePagingHeight + pagePagingMargin;

        // 计算表格最终高度（最小100px）
        this.tableHeight = bodyBaseHeight - bodyBasePadding - pagePagingTotalHeight;
        if (this.tableHeight < 100) this.tableHeight = 100;
      });
    },

    /**
     * 日期范围选择事件
     */
    selectime(value) {
      this.start_time = value[0] || "";
      this.end_time = value[1] || "";
    },

    /**
     * 表格查询事件
     */
    search() {
      this.tableloading = true;
      // 构造查询参数（保留订单状态用于查询）
      const data = {
        page: this.page,
        pageSize: this.pagesize,
        start_time: this.start_time ? this.start_time : null,
        end_time: this.end_time ? this.end_time : null,
        ...this.seachInput
      };
      data.locationId = this.seachInput.locationId.length > 0
        ? Number(this.seachInput.locationId[this.seachInput.locationId.length - 1])
        : 0,

        // 调用后端接口
        this.$axios
          .post("api/qms_work_order_task/GetList", data)
          .then((response) => {
            if (response.data.ret === 1) {
              this.tableData = response.data.data.result;
              this.total = response.data.data.total;
            }
          })
          .finally(() => {
            this.tableloading = false;
          });
    },

    /**
     * 新增按钮事件（已删除orderStatus字段重置）
     */
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      // 重置表单
      this.formData = {
        id: 0,
        plannedProductionQuantity: 0,
        workOrderNumber: "",
        locationId: "",
        versionNumber: "",
        productSn:""
      };
    },

    /**
     * 弹窗新增提交事件（表单无orderStatus字段）
     */
    modal_add() {
      this.add_button = true;
      const data = { ...this.formData };

      // 调用新增接口
      this.$axios
        .post("api/qms_work_order_task/Add", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search(); // 重新查询
            // 重置表单
            this.formData = {
              id: 0,
              plannedProductionQuantity: 0,
              workOrderNumber: "",
              locationId: "",
              versionNumber: "",
              productSn:""
            };
            this.tableRow = {};
          }
        })
        .finally(() => {
          this.add_button = false;
        });
    },

    /**
     * 修改按钮事件（已删除orderStatus字段赋值）
     */
    Edite() {
      if (!this.tableRow.id) {
        this.$Message.error("请选择一行数据进行修改");
        return;
      }

      this.modal = true;
      this.modal_title = "修改";
      // 赋值当前选中行数据到表单（无orderStatus字段）
      this.formData = {
        id: this.tableRow.id,
        plannedProductionQuantity: this.tableRow.plannedProductionQuantity,
        workOrderNumber: this.tableRow.workOrderNumber,
        locationId: this.tableRow.locationId,
        versionNumber: this.tableRow.versionNumber || "",
        productSn:this.tableRow.productSn || ""
      };
    },

    /**
     * 弹窗修改提交事件（表单无orderStatus字段）
     */
    modal_save() {
      this.add_button = true;
      const data = { ...this.formData };

      // 调用修改接口
      this.$axios
        .post("api/qms_work_order_task/Edite", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.search(); // 重新查询
            // 重置表单和选中行
            this.formData = {
              id: 0,
              plannedProductionQuantity: 0,
              workOrderNumber: "",
              locationId: "",
              versionNumber: ""
            };
            this.tableRow = {};
          }
        })
        .finally(() => {
          this.add_button = false;
        });
    },

    /**
     * 删除按钮事件
     */
    Delete() {
      if (!this.tableRow.id) {
        this.$Message.error("请选择一行数据进行删除");
        return;
      }

      // 确认删除弹窗
      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除该工单任务吗？删除后不可恢复！</p>",
        loading: true,
        onOk: () => {
          const data = { id: this.tableRow.id };

          // 调用删除接口
          this.$axios
            .post("api/qms_work_order_task/delete", data)
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.search(); // 重新查询
                this.tableRow = {};
              }
            })
            .finally(() => {
              this.$Modal.remove();
            });
        }
      });
    },

    /**
     * 表格多选事件
     */
    handleSelectRow(row) {
      this.tablecheckRow = row;
    },

    /**
     * 表格单行选中事件
     */
    handleRowChange(row) {
      this.tableRow = row;
    },

    /**
     * 页码切换事件
     */
    changePage(value) {
      this.page = value;
      this.search();
    },

    /**
     * 每页条数切换事件
     */
    handlePageSize(value) {
      this.pagesize = value;
      this.page = 1; // 重置为第一页
      this.search();
    }
  }
};
</script>

<style lang="less" scoped>
.content {
  display: flex;
  justify-content: center;
  align-items: center;
}

.page {}

.title {
  background-color: #515a6e;
}

.modal-body {
  height: 200px;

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
    background-size: 100% 100%;
  }

  .modal-body-left {
    float: left;
    width: 25%;
    height: 100%;
  }

  .modal-body-right {
    float: left;
    width: 100%;
    height: 100%;

    .modal-body-right-line {
      height: 50px;
      width: 100%;
    }
  }

  .modal-filter {
    height: 50px;
    width: 280px;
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
  }
}

.Button-Line {
  position: relative;
  padding-right: 120px;

  .filter-button {
    display: flex;
    gap: 8px;

    .expand-collapse-btn {
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
    }
  }
}
</style>