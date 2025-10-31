<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">工厂位置：</label>

          <Cascader change-on-select size="small" v-model="seachInput.locationId" :data="device_location_tree_menu">
          </Cascader>
        </div>
        <div class="filter">
          <label for="">班次名称：</label>
          <Input size="small" clearable v-model="seachInput.shiftName"></Input>
        </div>
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">新增</Button>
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

    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="330">
      <div class="modal-body content" style="height: 240px; ">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>班次名称：</label>
              <Input style="height: 22px;width: 180px;" size="small" clearable v-model="formData.shiftName"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>班次编码：</label>
              <Input style="height: 22px;width: 180px;" size="small" clearable v-model="formData.shiftCode"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>工厂位置：</label>
              <Cascader change-on-select size="small" v-model="formData.locationId" :data="device_location_tree_menu">
              </Cascader>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>开始时间：</label>
              <TimePicker format="HH:mm" style="height: 22px;" size="small" type="time" placeholder="请选择"
                v-model="formData.startTime">
              </TimePicker>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>结束时间：</label>
              <TimePicker format="HH:mm" size="small" type="time" placeholder="请选择" v-model="formData.endTime">
              </TimePicker>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <Button type="primary" v-if="modal_title == '添加'" :loading="add_button" @click="modal_add">新增</Button>
        <Button type="primary" v-if="modal_title == '修改'" :loading="add_button" @click="modal_save">保存</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
import CryptoJS from "crypto-js";
export default {
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: "img/shangchuan.png",
      modal: false,
      modal_title: "",
      add_button: false,
      device_location_tree_menu: [],//设备位置下拉树
      tableloading: false,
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
          title: "工厂位置",
          key: "factoryLocation",
          align: "center",
        },
        {
          title: "班次名称",
          key: "shiftName",
          align: "center",
        },
        {
          title: "维护人",
          key: "maintainer",
          align: "center",
        },
        {
          title: "开始时间",
          key: "startTime",
          align: "center",
        },
        {
          title: "结束时间",
          key: "endTime",
          align: "center",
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
      tablecheckRow: [],
      tableheight: 450,
      tableRow: [],
      formData: {
        shiftName: '',
        locationId: [],
        startTime: '',
        endTime: '',
        shiftCode: '',

      },
      seachInput: {
        locationId: [],
        shiftName: "",
      },
      tableHeight: 0,

    };
  },

  mounted() { },
  created() {
    this.calculateTableHeight();
    this.search();
    this.device_location_tree_data();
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
    // 设备位置树结构
    device_location_tree_data() {




      this.$axiosgher.get("iotMdc/v1/MachineLocation/GetTreeListTwo").then((response) => {

        this.device_location_tree_menu = response.data;

      })
        .catch((error) => { })
        .finally(() => {
          this.treeloding = false;

        });;

    },

    // 查询
    search() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: [],  //查询条件

      }

      // 故障内容
      data.Conditions.push(this.$params("del", "Value", 0));


      if (this.seachInput.locationId.length > 0) {
        data.Conditions.push(this.$params("locationId", "Value", Number(this.seachInput.locationId[this.seachInput.locationId.length - 1])));
      }



      data.Conditions.push(this.$params("shiftName", "FuzzyValue", this.seachInput.shiftName));



      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/WorkTime/GetWorkShiftPageList", data).then((response) => {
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

      };
    },
    // 弹窗添加按钮点击事件
    modal_add() {


      if (!this.formData.shiftCode) {

        this.$Message.error("请输入班次编码！");
        return;
      }

      var data = {
        ...this.formData,
        locationId: this.formData.locationId.length > 0 ? Number(this.formData.locationId[this.formData.locationId.length - 1]) : 0

      };


      // return;
      this.add_button = true;
      this.$axiosgher
        .post("iotMdc/v1/WorkShift/Add",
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
      this.formData.id = this.tableRow.id;
      this.formData.shiftName = this.tableRow.shiftName;
      this.formData.startTime = this.tableRow.startTime;
      this.formData.endTime = this.tableRow.endTime;
      this.formData.locationId = this.tableRow.location_pid;
      this.formData.shiftCode = this.tableRow.shiftCode;
      // 差一个

      console.log(this.formData);




    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;

      var data = {
        ...this.formData,
        locationId: this.formData.locationId.length > 0 ? Number(this.formData.locationId[this.formData.locationId.length - 1]) : 0
      }

      this.$axiosgher
        .post("iotMdc/v1/WorkShift/Update",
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
            .get("iotMdc/v1/WorkShift/Delete",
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
      width: 180px;
      text-align: right;
    }
  }
}
</style>