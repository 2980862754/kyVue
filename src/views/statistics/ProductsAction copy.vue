<template>
  <div class="page">
    <!-- 筛选区域 -->
    <div class="header_base">
      <!-- 基础筛选行 -->
      <div class="Seach-Line">


        <!-- 产线筛选 -->
        <div class="filter_base">
          <label>产线：</label>
          <Select size="small" filterable clearable v-model="searchForm.locationId" placeholder="选择产线">
            <Option v-for="item in locationList" :value="item.id" :key="item.id">
              {{ item.name }}
            </Option>
          </Select>
        </div>

        <!-- 产品筛选 -->
        <div class="filter_base">
          <label>产品：</label>
          <Select size="small" filterable clearable v-model="searchForm.productId" placeholder="选择产品">
            <Option v-for="item in productList" :value="item.id" :key="item.id">
              {{ item.name }}
            </Option>
          </Select>
        </div>

        <!-- 工序筛选 -->
        <div class="filter_base">
          <label>工序：</label>
          <Select size="small" filterable clearable v-model="searchForm.process_stdId" placeholder="选择工序">
            <Option v-for="item in processList" :value="item.id" :key="item.id">
              {{ item.name }}
            </Option>
          </Select>
        </div>

        <!-- 时间范围 -->
        <div class="filterTime_base">
          <label>创建日期：</label>
          <DatePicker style="width: 280px;" size="small" type="datetimerange" :value="dateRange" confirm
            placeholder="选择日期范围" format="yyyy-MM-dd HH:mm:ss" @on-change="handleDateChange"></DatePicker>
        </div>

        <!-- 工单编号 -->
        <div class="filter_base">
          <label>工单编号：</label>
          <Input size="small" clearable v-model="searchForm.workOrderNumber" placeholder="输入工单编号"></Input>
        </div>

        <!-- 处理结果 -->
        <div class="filter_base">
          <label>处理结果：</label>
          <Select size="small" clearable v-model="searchForm.result" placeholder="选择处理结果">
            <Option v-for="item in resultList" :value="item.id" :key="item.id">
              {{ item.name }}
            </Option>
          </Select>
        </div>
      </div>


      <!-- 按钮行 -->
      <div class="Button-Line">
        <Button type="primary" icon="ios-search" @click="handleSearch()">查询</Button>


      </div>
    </div>

    <div class="body_base" ref="bodyBase"  style="overflow: hidden;">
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
  </div>
</template>

<script>
export default {
  name: "ProductionRecordQuery",
  data() {
    return {
      // 筛选条件
      dateRange: [],
      collapseState: false,
      searchForm: {
        start_time: null,
        end_time: null,
        locationId: "",
        productId: "",
        process_stdId: "",
        workOrderNumber: "",
        result: "",
        page: 1,
        pageSize: 10
      },

      // 表格数据
      tableData: [],
      tableColumns: [
        {
          type: "index",
          title: "序号",
          align: "center",
          width: 80,
          render: (h, params) => params.index + (this.page - 1) * this.pageSize + 1
        },
        { title: "产线", key: "locationName", align: "center", minWidth: 120 },
        { title: "产品", key: "productName", align: "center", minWidth: 150 },
        { title: "工序", key: "process_stdName", align: "center", minWidth: 120 },
        { title: "工单编号", key: "workOrderNumber", align: "center", minWidth: 150 },
        {
          title: "处理结果",
          key: "result",
          align: "center",
          minWidth: 100,
          render: (h, params) => {
            const status = params.row.result;
            return h("Tag", {
              props: { type: status === 1 ? "success" : "error" }
            }, status === 1 ? "合格" : "不合格");
          }
        },
        { title: "创建人", key: "createUserName", align: "center", minWidth: 120 },
        { title: "创建时间", key: "createTime", align: "center", minWidth: 180 }
      ],

      // 分页配置
      page: 1,
      pageSize: 10,
      totalCount: 0,
      tableHeight: 450,
      tableLoading: false,

      // 下拉框数据
      locationList: [],
      productList: [],
      processList: [],
      resultList: []
    };
  },
  mounted() {
    // 初始化
    this.calculateTableHeight();
    this.getSelectData();
    this.handleSearch();

  },

  methods: {

    more_conditionsClick(){
      this.collapseState = !this.collapseState;

    },

    // 计算表格高度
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
        const pagePagingHeight = pagePaging.offsetHeight;
        const pagePagingStyle = window.getComputedStyle(pagePaging);
        const pagePagingMarginTop = parseInt(pagePagingStyle.marginTop) || 0;
        const pagePagingMarginBottom = parseInt(pagePagingStyle.marginBottom) || 0;
        const pagePagingTotalHeight = pagePagingHeight + pagePagingMarginTop + pagePagingMarginBottom;

        // 计算表格最终高度
        this.tableHeight = bodyBaseHeight -
          pagePagingTotalHeight -
          bodyBasePaddingTop -
          bodyBasePaddingBottom;

        // 确保表格有最小高度
        if (this.tableHeight < 100) {
          this.tableHeight = 100;
        }
      });
    },

    // 获取下拉框数据
    getSelectData() {
      this.$axios.post("api/Pass/GetSelectData").then(res => {
        if (res.data.ret === 1) {
          this.locationList = res.data.data.locationList || [];
          this.productList = res.data.data.productList || [];
          this.processList = res.data.data.processList || [];
          this.resultList = res.data.data.resultList || [];
        }
      });
    },

    // 日期范围变更
    handleDateChange(value) {
      this.searchForm.start_time = value[0] || null;
      this.searchForm.end_time = value[1] || null;
    },

    // 查询数据
    handleSearch() {
      this.tableLoading = true;
      this.searchForm.page = this.page;
      this.searchForm.pageSize = this.pageSize;

      this.$axios.post("api/Pass/GetList", this.searchForm).then(res => {
        if (res.data.ret === 1) {
          this.tableData = res.data.data.result || [];
          this.totalCount = res.data.data.total || 0;
        }
      }).finally(() => {
        this.tableLoading = false;
      });
    },

    // 重置筛选条件
    handleReset() {
      this.dateRange = [];
      this.searchForm = {
        start_time: null,
        end_time: null,
        locationId: "",
        productId: "",
        process_stdId: "",
        workOrderNumber: "",
        result: "",
        page: 1,
        pageSize: 10
      };
      this.page = 1;
      this.handleSearch();
    },

    // 分页变更
    handlePageChange(page) {
      this.page = page;
      this.handleSearch();
    },

    // 每页条数变更
    handlePageSizeChange(pageSize) {
      this.pageSize = pageSize;
      this.page = 1;
      this.handleSearch();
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