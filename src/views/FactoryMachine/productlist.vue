<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">产品编号：</label>
          <Input size="small" clearable v-model="seachInput.productCode"></Input>
        </div>
        <div class="filter">
          <label for="">产品名称：</label>
          <Input size="small" clearable v-model="seachInput.productName"></Input>
        </div>
        <div class="filter">
          <label for="">产品规格：</label>
          <Input size="small" clearable v-model="seachInput.productSpec"></Input>
        </div>
        <div class="filterTime" style="width: 350px;">
          <label for="">创建日期：</label>
          <DatePicker size="small" id="日期" type="datetimerange" :value="DateRg" confirm transfer placeholder=""
            format="yyyy-MM-dd" style="width: 200px;" @on-change="selectime"></DatePicker>
        </div>
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
        </div>
      </div>
    </div>

    <div class="body_base" ref="bodyBase">
      <Table size="small" :height="tableHeight" :loading="tableloading" @on-current-change="handleRowChange"
        @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
        class="tableClass"></Table>
      <div class="page_paging" ref="pagePaging">
        <div class="pages">
          <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
        </div>
      </div>
    </div>

    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="600">
      <div class="modal-body content" style="height: 150px; ">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>产品编号：</label>
              <Input size="small" clearable v-model="formData.ProductSn"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>产品名称：</label>
              <Input size="small" clearable v-model="formData.ProductName"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>产品图号：</label>
              <Input size="small" clearable v-model="formData.DrawSn"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>产品规格：</label>
              <Input size="small" clearable v-model="formData.ProductSpec"></Input>
            </div>
          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>备注：</label>
              <Input size="small" clearable v-model="formData.Remarks"></Input>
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
      modal: false,
      modal_title: "",
      add_button: false, // 按钮防抖
      tableloading: false,
      start_time: '',
      end_time: '',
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
          title: "产品编号",
          key: "productSn",
          align: "center",
        },
        {
          title: "产品名称",
          key: "productName",
          align: "center",
        },
        {
          title: "产品图号",
          key: "drawSn",
          align: "center",
        },
        {
          title: "产品规格",
          key: "productSpec",
          align: "center",
          width: 250,
        },
        {
          title: "图片",
          key: "image",
          align: "center",
          render: (h, params) => {
            const color = params.row.status === '启用' ? 'blue' : '#ccc';
            return h('div', { style: { color } }, params.row.image);
          },
        },
        {
          title: "状态",
          key: "status",
          align: "center",
        },
        {
          title: "维护人",
          key: "maintainer",
          align: "center",
        },
        {
          title: "维护时间",
          key: "createdDate",
          align: "center",
          width: 180,
        },
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tablecheckRow: [], // 多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行
      formData: {
        ProductSn: "", //产品序列号
        ProductName: "", //产品名称
        DrawSn: "", //产品图号
        ProductSpec: "", //产品规格
        Remarks: "", //备注
        id: 0,
      },
      seachInput: {
        productCode: "",
        productName: "",
        productSpec: "",
      },
      DateRg: [],
      tableHeight: 0,
    };
  },

  mounted() {
    this.calculateTableHeight();
    this.search();
  },
  created() {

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
          bodyBasePaddingBottom;




        // 确保表格有最小高度
        if (this.tableHeight < 100) {
          this.tableHeight = 100;
        }
      });
    },
    selectime(value) {
      // 处理开始时间，添加 00:00:00
      this.start_time = `${value[0]} 00:00:00`;

      // 处理结束时间，添加 23:59:59
      this.end_time = `${value[1]} 23:59:59`;

      // 更新日期范围
      this.DateRg = [this.start_time, this.end_time];
    },
    // 查询
    search() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: [],  //查询条件

      }


      // 产品名称
      data.Conditions.push(this.$params("productName", "FuzzyValue", this.seachInput.productName));

      // 产品编号
      data.Conditions.push(this.$params("productSn", "FuzzyValue", this.seachInput.productCode));

      //产品规格
      data.Conditions.push(this.$params("ProductSpec", "FuzzyValue", this.seachInput.ProductSpec));

      // 创建日期
      data.Conditions.push(this.$params("createdDate", "DateRange", this.DateRg));


      console.log(data, "请求参数");


      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/Product/GetPageList", data).then((response) => {
        this.tableData = response.data.currentPageData;
        this.total = response.data.totalCount;


      })
        .catch((error) => { })
        .finally(() => {

          this.tableloading = false;
        });;

    },
    // 添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      this.formData = {
        ProductSn: "", //产品序列号
        ProductName: "", //产品名称
        DrawSn: "", //产品图号
        ProductSpec: "", //产品规格
        Remarks: "", //备注
        id: 0,
      };
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      var data = {
        ...this.formData

      };
      this.add_button = true;
      this.$axiosgher
        .post("iotMdc/v1/Product/Add",
          data
        )
        .then((response) => {
          this.$Message.success("操作成功");
          this.modal = false;

          this.search();


        })
        .finally(() => {
          this.add_button = false;
        });
    },
    // 修改按钮点击事件
    Edite() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改";
      this.formData.ProductSn = this.tableRow.productSn;
      this.formData.ProductName = this.tableRow.productName;
      this.formData.DrawSn = this.tableRow.drawSn;
      this.formData.ProductSpec = this.tableRow.productSpec;
      this.formData.Remarks = this.tableRow.remarks;
      this.formData.id = this.tableRow.id;
      console.log(JSON.stringify(this.formData));
      console.log(JSON.stringify(this.tableRow));



    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;

      var data = {
        ...this.formData
      }
      this.$axiosgher
        .post("iotMdc/v1/Product/Update",
          data
        )
        .then((response) => {
          this.$Message.success("操作成功");
          this.modal = false;


          this.search();

        })
        .finally(() => {

          this.add_button = false;
        });

    },
    // 删除按钮点击事件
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

          var params = {
            ...this.tableRow
          }


          this.$axiosgher
            .get("iotMdc/v1/Product/Delete",
              { params }
            )
            .then((response) => {
              if (response.data) {
                this.$Message.success("操作成功！");
                this.search();
              }
              else {
                this.$Message.error("操作失败！");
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
    // 选择最多显示数量的事件
    handlePageSize(value) {
      this.pagesize = value;
      if (this.pagesize > 10) {
        this.tableheight = 630;
      } else {
        this.tableheight = 450;
      }
      this.search();
    },

  },

};
</script>

<style lang="less" scoped>
.content {
  display: flex;
  justify-content: center;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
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
    width: 100%;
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
</style>