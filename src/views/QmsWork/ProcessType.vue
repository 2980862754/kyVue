<template>
  <div class="page">
    <div class="header_base">
      <div class="Seach-Line">
        <div class="filter_base">
          <label for="">检验工作项：</label>
          <Input size="small" clearable v-model="seachInput.check_work_item"></Input>
        </div>
        <div class="filter_base" >
          <label for="" style="width: 100px;">检验工作子项：</label>
          <Input size="small" clearable v-model="seachInput.check_work_children_item"></Input>
        </div>
        <div class="filter_base">
          <label for="">检验项上限：</label>
          <Input size="small" clearable v-model="seachInput.check_item_upper"></Input>
        </div>
               <div class="filter_base">
          <label for="">检验项下限：</label>
          <Input size="small" clearable v-model="seachInput.check_item_lower"></Input>
        </div>
        <div class="filterTime_base">
          <label for="">创建日期：</label>
          <DatePicker style="width: 280px;" size="small" id="日期" type="datetimerange" :value="DateRg" confirm transfer
            placeholder="" format="yyyy-MM-dd HH:mm:ss" @on-change="selectime"></DatePicker>
        </div>
      </div>
      <div class="Seach-Line" v-if="collapseState">
 
        <div class="filter_base">
          <label for="">检验项基准：</label>
          <Input size="small" clearable v-model="seachInput.check_item_base"></Input>
        </div>
        <div class="filter_base">
          <label for="">备注：</label>
          <Input size="small" clearable v-model="seachInput.remark"></Input>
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
    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="800">
      <div class="modal-body" style="height: 280px">
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for=""><i>*</i>检验工作项：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.check_work_item"></Input>
            </div>
          </div>
          <div class="modal-filter">
            <label for="">检验工作子项：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.check_work_children_item" placeholder=""></Input>
            </div>
          </div>
        </div>
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for="">检验项上限：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.check_item_upper" placeholder=""></Input>
            </div>
          </div>
          <div class="modal-filter">
            <label for="">检验项下限：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.check_item_lower" placeholder=""></Input>
            </div>
          </div>
        </div>
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for="">检验项基准：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.check_item_base" placeholder=""></Input>
            </div>
          </div>
          <div class="modal-filter">
            <label for="">备注：</label>
            <div class="modal-Inputs">
              <Input size="small" clearable v-model="formData.remark" placeholder=""></Input>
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
          title: "检验工作项",
          key: "check_work_item",
          align: "center",
          width: 180,
        },
        {
          title: "检验工作子项",
          key: "check_work_children_item",
          align: "center",
          width: 180,
        },
        {
          title: "检验项上限",
          key: "check_item_upper",
          align: "center",
          width: 120,
        },
        {
          title: "检验项下限",
          key: "check_item_lower",
          align: "center",
          width: 120,
        },
        {
          title: "检验项基准",
          key: "check_item_base",
          align: "center",
          width: 120,
        },
        {
          title: "备注",
          key: "remark",
          align: "center",
          width: 200,
        },
        {
          title: "创建人",
          key: "create_by_name",
          align: "center",
          width: 120,
        },
        {
          title: "创建时间",
          key: "create_time",
          align: "center",
          width: 200,
        },
        {
          title: "更新人",
          key: "update_by_name",
          align: "center",
          width: 120,
        },
        {
          title: "更新时间",
          key: "update_time",
          align: "center",
          width: 200,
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
        id: 0,
        check_work_item: "",
        check_work_children_item: "",
        check_item_upper: "",
        check_item_lower: "",
        check_item_base: "",
        remark: "",
        create_by: "",
        update_by: "",
        create_time: "",
        update_time: "",
        del: false
      },
      seachInput: {
        check_work_item: "",
        check_work_children_item: "",
        check_item_upper: "",
        check_item_lower: "",
        check_item_base: "",
        remark: "",
        start_time: "",
        end_time: ""
      },
      collapseState: false,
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
        pageSize: this.pagesize,
        ...this.seachInput,
        start_time: this.start_time !== "" ? this.start_time : null,
        end_time: this.end_time !== "" ? this.end_time : null,
      };
      this.$axios
        .post("api/qmsProcessSettingInfo/GetList", data)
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
    //添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      this.formData = {
        id: 0,
        check_work_item: "",
        check_work_children_item: "",
        check_item_upper: "",
        check_item_lower: "",
        check_item_base: "",
        remark: "",
        create_by: this.UserId || 0, // 假设当前用户ID从全局变量获取
        update_by: this.UserId || 0,
        create_time: new Date(),
        update_time: new Date(),
        del: false
      };
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;
      var data = { ...this.formData };
      this.$axios
        .post("api/qmsProcessSettingInfo/Add", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search();
            this.formData = {
              id: 0,
              check_work_item: "",
              check_work_children_item: "",
              check_item_upper: "",
              check_item_lower: "",
              check_item_base: "",
              remark: "",
              create_by: "",
              update_by: "",
              create_time: "",
              update_time: "",
              del: false
            };
            this.tableRow = [];
          }
        })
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
      this.formData = {
        id: this.tableRow.id,
        check_work_item: this.tableRow.check_work_item,
        check_work_children_item: this.tableRow.check_work_children_item,
        check_item_upper: this.tableRow.check_item_upper,
        check_item_lower: this.tableRow.check_item_lower,
        check_item_base: this.tableRow.check_item_base,
        remark: this.tableRow.remark,
        create_by: this.tableRow.create_by,
        update_by: this.UserId || 0, // 假设当前用户ID从全局变量获取
        create_time: this.tableRow.create_time,
        update_time: new Date(),
        del: this.tableRow.del
      };
    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;
      var data = { ...this.formData };
      this.$axios
        .post("api/qmsProcessSettingInfo/Edite", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.tableRow = [];
            this.formData = {
              id: 0,
              check_work_item: "",
              check_work_children_item: "",
              check_item_upper: "",
              check_item_lower: "",
              check_item_base: "",
              remark: "",
              create_by: "",
              update_by: "",
              create_time: "",
              update_time: "",
              del: false
            };
            this.search();
          }
        })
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
            .post("api/qmsProcessSettingInfo/Delete", data)
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.search();
                this.tableRow = [];
              }
            })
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
  height: 280px;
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
    height: 70px;
    width: 360px;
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
      width: 120px;
      text-align: right;
      margin-right: 10px;
    }
    i {
      color: red;
      margin-right: 2px;
    }
  }
  .modal-Inputs {
    width: 200px;
  }
}
.Button-Line {
  position: relative;
  padding-right: 120px;
  margin-top: 15px;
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
.header_base {
  margin-bottom: 15px;
}
.Seach-Line {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.filter_base {
  display: flex;
  align-items: center;
  label {
    font-size: 12px;
    margin-right: 8px;
    width: 80px;
    text-align: right;
  }
  Input {
    width: 180px;
  }
}
.filterTime_base {
  display: flex;
  align-items: center;
  label {
    font-size: 12px;
    margin-right: 8px;
    width: 80px;
    text-align: right;
  }
}
.page_paging {
  margin-top: 15px;
  display: flex;
  justify-content: right;
}
.tableClass {
  width: 100%;
}
</style>