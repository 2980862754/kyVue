<template>
  <div class="page">
    <div class="header_base">
      <div class="Seach-Line">
        <div class="filter_base">
          <label for="">分类：</label>
          <Input size="small" clearable v-model="seachInput.classify"></Input>
        </div>
        <div class="filter_base">
          <label for="">键：</label>
          <Input size="small" clearable v-model="seachInput.key"></Input>
        </div>
        <div class="filter_base">
          <label for="">值：</label>
          <Input size="small" clearable v-model="seachInput.value"></Input>
        </div>
        <div class="filterTime_base">
          <label for="">创建日期：</label>
          <DatePicker style="width: 280px;" size="small" id="日期" type="datetimerange" :value="DateRg" confirm transfer
            placeholder="" format="yyyy-MM-dd HH:mm:ss" @on-change="selectime"></DatePicker>
        </div>
      </div>
      <div class="Seach-Line" v-if="collapseState">
        <div class="filter_base">
          <label for="">分类：</label>
          <Select size="small" filterable>
            <Option v-for="option in select_input" :value="option.id" :key="option.value">{{ option.name }}</Option>
          </Select>
        </div>
        <div class="filter_base">
          <label for="">树选器：</label>
          <Cascader size="small" :data="pull_down_tree" trigger="hover" />
        </div>
      </div>
      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
          <Button class="expand-collapse-btn" type="primary" :icon="collapseState ? 'ios-arrow-up' : 'ios-arrow-down'"
            @click="collapseState = !collapseState">
            {{ collapseState ? '收起' : '更多条件' }}
          </Button>
        </div>
      </div>
    </div>
    <div class="body_base" ref="bodyBase">
      <div style="width: 100%;overflow: auto;" >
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
    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="600">
      <div class="modal-body" style="height: 100px">
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for=""><i>*</i>分类名称：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.classify"></Input>
            </div>
          </div>
          <div class="modal-filter">
            <label for=""><i>*</i>键：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.key"></Input>
            </div>
          </div>
        </div>
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for=""><i>*</i>值1：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.value"></Input>
            </div>
          </div>
          <div class="modal-filter">
            <label for=""><i>*</i>值2：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.value2" placeholder=""></Input>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modal = false">取消</Button>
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
      backgroundImageUrl: "img/shangchuan.png",
      modal: false,
      modal_title: "",
      add_button: false, //按钮防抖
      tableloading: false,
      start_time: "",
      end_time: "",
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
          title: "分类名",
          key: "classify",
          align: "center",
        },
        {
          title: "键",
          key: "key",
          align: "center",
          width: 100,
        },
        {
          title: "值1",
          key: "value",
          align: "center",
          width: 100,
        },
        {
          title: "值2",
          key: "value2",
          align: "center",
          width: 100,
        },
        {
          title: "创建人",
          key: "createName",
          align: "center",
          width: 100,
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "center",
          width: 180,
        },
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
      seachInput: {
        classify: "",
        key: "",
        value: "",
        value2: "",
      },
      collapseState: false,
      // 下拉框
      select_input: [
        {
          id: 1,
          name: "选择的数据1"
        },
        {
          id: 2,
          name: "选择的数据2"
        },
        {
          id: 3,
          name: "选择的数据3"
        },
      ],
      // 下拉树
      pull_down_tree: [{
        value: 'zhejiang',
        label: '浙江',
        children: [{
          value: 'hangzhou',
          label: '杭州',
          children: [{
            value: 'xihu',
            label: '西湖',
            code: 310000
          }]
        }]
      }, {
        value: 'jiangsu',
        label: '江苏',
        children: [{
          value: 'nanjing',
          label: '南京',
          children: [{
            value: 'zhonghuamen',
            label: '中华门',
            code: 210000
          }]
        }]
      }],
      tableHeight: 0, // 表格动态高度
      DateRg: [] // 补充日期范围初始值
    };
  },

  mounted() {
    // 初始化时计算一次表格高度
    this.calculateTableHeight();
  },

  created() {
    this.search();
  },

  methods: {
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
        pagesize: this.pagesize,
        ...this.seachInput,
        start_time: this.start_time !== "" ? this.start_time : null,
        end_time: this.end_time !== "" ? this.end_time : null,
      };
      this.$axios
        .post("api/dictionary/GetList", data)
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
</style>
