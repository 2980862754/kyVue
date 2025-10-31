<template>
  <div class="page">
    <div class="header_base">
      <div class="Seach-Line">

        <!-- 产品码 -->
        <div class="filter_base">
          <label>产品码：</label>

          <Input size="small" v-model="searchForm.QrCode" placeholder="输入产品码"></Input>


        </div>

        <!-- 生产单号 -->
        <div class="filter_base">
          <label>生产单号：</label>

          <Input size="small" v-model="searchForm.workOrderNumber" placeholder="输入生产单号"></Input>


        </div>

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
      <div class="Seach-Line">
        <!-- 时间范围 -->
        <div class="filterTime_base" style="width: 400px;">
          <label>日期范围：</label>
          <div>
            <DatePicker style="width: 275px;" size="small" type="datetimerange" :value="dateRange" confirm
              placeholder="选择日期范围" format="yyyy-MM-dd HH:mm:ss" @on-change="handleDateChange"></DatePicker>
          </div>
        </div>
      </div>


      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <!-- <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button> -->
          <!-- <Button class="expand-collapse-btn" type="primary" :icon="collapseState ? 'ios-arrow-up' : 'ios-arrow-down'"
            @click="more_conditionsClick">
            {{ collapseState ? '收起' : '更多条件' }}
          </Button> -->
        </div>
      </div>
    </div>
    <div class="body_base" ref="bodyBase">
      <div style="width: 100%;overflow: auto;">
        <Table :height="tableHeight" size="small" :loading="tableloading" @on-current-change="handleRowChange"
          @on-selection-change="handleSelectRow" :data="tableData" :columns="tableColumns" class="tableClass"></Table>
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
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: "img/shangchuan.png",
      modal: false,
      modal_title: "",
      add_button: false, //按钮防抖
      tableloading: false,
      start_time: "",
      end_time: "",
      tableColumns: [
        {
          type: "index",
          title: "序号",
          align: "center",
          width: 80,
          render: (h, params) => params.index + (this.page - 1) * this.pageSize + 1
        },
        { title: "产品码", key: "qrCode", align: "left", minWidth: 180 },
        { title: "设备", key: "machineName", align: "left", minWidth: 120 },
        { title: "产线", key: "locationName", align: "center", minWidth: 120 },
        { title: "产品", key: "productName", align: "center", minWidth: 150 },
        { title: "工序", key: "process_stdName", align: "center", minWidth: 120 },
        { title: "生产单号", key: "workOrderNumber", align: "center", minWidth: 150 },
        {
          title: "过站结果",
          key: "result",
          align: "center",
          fixed: "right",

          minWidth: 150,
          render: (h, params) => {
            const status = params.row.result;
            const isQualified = status === 1;
            const bgColor = isQualified ? "#19BE6B" : "#ED4014";
            const textColor = "#fff";

            return h("div", {
              style: {
                width: "100%",
                height: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "4px 8px",
                borderRadius: "4px"
              }
            }, [
              h("Tag", {
                props: {
                  type: isQualified ? "success" : "error"
                },
                style: {
                  backgroundColor: bgColor,
                  color: textColor,
                  padding: "5px 30px",
                  border: "none",
                }
              }, isQualified ? "合格" : "不合格")
            ]);
          }
        },
        { title: "上料日期", key: "feedingTime", align: "center", minWidth: 180 },
        { title: "下料日期", key: "blankingTime", align: "center", minWidth: 180 },
        { title: "过站人", key: "createUserName", align: "center", minWidth: 120 },
        { title: "创建日期", key: "createTime", align: "center", minWidth: 180 },

      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tablecheckRow: [], //多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行
      formData: {
        classify: "",
        key: "",
        value: "",
        value2: "",
        id: 0,
      },
      searchForm: {
        start_time: null,
        end_time: null,
        locationId: "",
        productId: "",
        process_stdId: "",
        workOrderNumber: "",
        result: "",
        QrCode: "",

      },

      collapseState: false,

      tableHeight: 0, // 表格动态高度
      // 下拉框数据
      locationList: [],
      productList: [],
      processList: [],
      resultList: [],
      DateRg: [] // 补充日期范围初始值
    };
  },

  mounted() {

  },

  created() {
    this.search();
    this.getSelectData();
    // 初始化时计算一次表格高度
    this.calculateTableHeight();
  },

  methods: {
    more_conditionsClick() {
      this.collapseState = !this.collapseState;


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

    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
    },
    //查询
    search() {
      this.tableloading = true;
      var data = {
        page: this.page,
        pageSize: this.pagesize,
        ...this.searchForm,
        start_time: this.start_time !== "" ? this.start_time : null,
        end_time: this.end_time !== "" ? this.end_time : null,

      };
      this.$axios
        .post("api/Pass/GetList", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.tableData = response.data.data.result;
            this.total = response.data.data.total;
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.tableloading = false;
        });
    },
    //添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      this.formData = {
        classify: "",
        key: "",
        value: "",
        value2: "",
        id: 0,
      };
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;
      var data = { ...this.formData };
      this.$axios
        .post("api/dictionary/Add", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search();
            this.formData = {
              classify: "",
              key: "",
              value: "",
              value2: "",
              id: 0,
            };
            this.tableRow = [];
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },
    //修改按钮点击事件
    Edite() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改";
      this.formData.classify = this.tableRow.classify;
      this.formData.id = this.tableRow.id;
      this.formData.key = this.tableRow.key;
      this.formData.value = this.tableRow.value;
      this.formData.value2 = this.tableRow.value2;
    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;
      var data = { ...this.formData };
      this.$axios
        .post("api/dictionary/Edite", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.tableRow = [];
            this.formData = {
              classify: "",
              key: "",
              value: "",
              value2: "",
              id: 0,
            };
            this.search();
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },
    //删除按钮点击事件
    Delete() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条数据吗？</p>",
        loading: true,
        onOk: () => {
          var data = { id: this.tableRow.id };
          this.$axios
            .post("api/dictionary/delete", data)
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
    // 列表 多选框点击事件
    handleSelectRow(row) {
      this.tablecheckRow = row;
    },
    // 列表点击事件
    handleRowChange(row) {
      this.tableRow = row;
    },
    // 选择页数的点击事件
    changePage(value) {
      this.page = value;
      this.search();
    },
    //选择最多显示数量的事件
    handlePageSize(value) {
      this.pagesize = value;
      this.search();
    },
  },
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

.ivu-date-picker-editor {
  width: 400px !important;
}
</style>
