<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">物料编号：</label>
          <Input size="small" clearable v-model="seachInput.material_code"></Input>
        </div>
        <div class="filter">
          <label for="">物料名称：</label>
          <Input size="small" clearable v-model="seachInput.material_name"></Input>
        </div>
        <!-- <div class="filter">
          <label for="">物料数量：</label>
          <Input clearable v-model="seachInput.material_number"></Input>
        </div> -->
        <!-- <div class="filter">
          <label for="">最小库存：</label>
          <Input clearable v-model="seachInput.client_min_number"></Input>
        </div>
        <div class="filter">
          <label for="">单位：</label>
          <Input clearable v-model="seachInput.unit"></Input>
        </div>
        <div class="filterTime" style="width: 350px;">
          <label for="">创建日期：</label>
          <DatePicker id="日期" type="datetimerange" :value="DateRg" confirm transfer placeholder="" format="yyyy-MM-dd"
            style="width: 200px;" @on-change="selectime"></DatePicker>
        </div> -->
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
          <Button type="primary" @click="CkEdite()">出库</Button>
          <Button type="primary" @click="RkEdite()">入库</Button>
        </div>
      </div>
    </div>

    <div class="body">
      <!-- :height="tableHeight" -->
      <Table :loading="tableloading" @on-current-change="handleRowChange" @on-selection-change="handleSelectRow"
        highlight-row :data="tableData" :columns="tableColumns" class="tableClass"></Table>
      <div class="page_fy">
        <div class="pages">
          <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
        </div>
      </div>
    </div>

    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="600">
      <div class="modal-body content">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>物料编号：</label>
              <Input size="small" clearable v-model="formData.material_code"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>物料名称：</label>
              <Input size="small" clearable v-model="formData.material_name"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>物料数量：</label>
              <Input size="small" v-model="formData.material_number" type="number" :min="0"
                @on-keypress="handleNumberInput"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>最小库存：</label>
              <Input size="small" v-model="formData.client_min_number" type="number" :min="0"
                @on-keypress="handleNumberInput"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>单位：</label>
              <Input size="small" clearable v-model="formData.unit"></Input>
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

    <Modal v-model="modalnumber" :title="modalnumber_title" :loading="loading" :width="300">
      <div class="modal-body content">
        <div class="modal-body-right-line" >
          <div class="modal-filter">
            <label for=""><i>*</i>物料数量：</label>
            <Input size="small" v-model="formData.material_number" type="number" :min="0"
              @on-keypress="handleNumberInput"></Input>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modalnumber = false">取消</Button>
        <Button type="primary" v-if="modalnumber_title == '出库'" :loading="outbound_button"
          @click="Outbound_save">出库</Button>
        <Button type="primary" v-if="modalnumber_title == '入库'" :loading="outbound_button"
          @click="Inbound_save">入库</Button>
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
      add_button: false, // 按钮防抖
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
          title: "物料编号",
          key: "material_code",
          align: "center",
          // width: 100,
        },
        {
          title: "物料名称",
          key: "material_name",
          align: "center",
          // width: 100,
        },
        {
          title: "物料数量",
          key: "material_number",
          align: "center",
          // width: 100,
        },
        {
          title: "客户最小库存",
          key: "client_min_number",
          align: "center",
          // width: 100,
        },
        {
          title: "单位",
          key: "unit",
          align: "center",
          // width: 100,
        },
        {
          title: "维护人",
          key: "CreateUserName",
          align: "center",
          // width: 100,
        },
        {
          title: "维护时间",
          key: "CreateTime",
          align: "center",
          // width: 180,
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
        material_code: "",
        material_name: "",
        material_number: "",
        client_min_number: "",
        unit: "",
        id: 0,
      },
      seachInput: {
        material_code: "",
        material_name: "",
        material_number: "",
        client_min_number: "",
        unit: "",
        start_time: "",
        end_time: "",
      },

      outbound_button: false,
      modalnumber: false,
    };
  },
  mounted() { },
  created() {
    this.search();
  },
  methods: {
    handleNumberInput(e) {
      const keyCode = e.keyCode || e.which;
      // 只允许数字输入
      if (keyCode < 48 || keyCode > 57) {
        e.preventDefault();
      }
    },
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
    },
    // 查询
    search() {
      this.tableloading = true;
      var data = {
        page: this.page,
        pagesize: this.pagesize,
        ...this.seachInput,
        start_time:
          this.start_time != "" ? this.start_time + " 00:00:00" : null,
        end_time: this.end_time != "" ? this.end_time + " 23:59:59" : null,
      };
      this.$axios
        .post("api/ContainerController/GetList", data)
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
    // 添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      this.formData = {
        material_code: "",
        material_name: "",
        material_number: "",
        client_min_number: "",
        unit: "",
        id: 0,
      };
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;
      var data = {
        ...this.formData,
      };
      this.$axios
        .post("api/ContainerController/Add", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modalnumber = false;
            this.search();
            this.formData = {
              material_code: "",
              material_name: "",
              material_number: "",
              client_min_number: "",
              unit: "",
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
    // 修改按钮点击事件
    Edite() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改";
      this.formData.material_code = this.tableRow.material_code;
      this.formData.material_name = this.tableRow.material_name;
      this.formData.material_number = this.tableRow.material_number;
      this.formData.client_min_number = this.tableRow.client_min_number;
      this.formData.unit = this.tableRow.unit;
      this.formData.id = this.tableRow.id;
    },

    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;
      var data = {
        ...this.formData,
      };
      this.$axios
        .post("api/ContainerController/Edite", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.tableRow = [];
            this.formData = {
              material_code: "",
              material_name: "",
              material_number: "",
              client_min_number: "",
              unit: "",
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
    RkEdite() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modalnumber = true;
      this.modalnumber_title = "入库";
      this.formData.material_number = this.formData.material_number;
      this.formData.id = this.tableRow.id;
    },
    CkEdite() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modalnumber = true;
      this.modalnumber_title = "出库";
      this.formData.material_number = this.formData.material_number;
      this.formData.id = this.tableRow.id;
    },

    Outbound_save() {
      this.outbound_button = true;
      var data = {
        ...this.formData,
      };
      this.$axios
        .post("api/ContainerController/Outbound", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("出库成功！");
            this.modalnumber = false;
            this.tableRow = [];
            this.formData = {
              client_min_number: "",
              id: 0,
            };
            this.search();
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.outbound_button = false;
        });
    },
    Inbound_save() {
      this.outbound_button = true;
      var data = {
        ...this.formData,
      };
      this.$axios
        .post("api/ContainerController/Inbound", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("入库成功！");
            this.modalnumber = false;
            this.tableRow = [];
            this.formData = {
              client_min_number: "",
              id: 0,
            };
            this.search();
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.outbound_button = false;
        });
    },
    // 删除按钮点击事件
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
            id: this.tableRow.id,
          };
          this.$axios
            .post("api/ContainerController/delete", data)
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
    // 上传图片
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
        // 创建 XMLHttpRequest 对象
        var xhr = new XMLHttpRequest();
        xhr.open("POST", _this.baseurl + "api/file/Upload", true);
        // 设置请求头
        xhr.setRequestHeader("Token", token);
        // 创建 FormData 对象，用于发送文件数据
        var formData = new FormData();
        formData.append("file", file);
        // 监听上传进度
        xhr.upload.onprogress = function (event) {
          if (event.lengthComputable) {
            var percentComplete = (event.loaded / event.total) * 100;
            console.log("上传进度：" + percentComplete.toFixed(2) + "%");
          }
        };
        // 监听请求完成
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
        // 监听请求错误
        xhr.onerror = function () {
          _this.$Message.error("请求出错！");
        };
        // 发送请求
        xhr.send(formData);
      });
      // 触发文件选择
      fileInput.click();
    },
  },
  computed: {
    tableHeight() {
      return this.pagesize > 10 ? this.tableheight : undefined;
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
  height: auto;

  padding-right: 40px;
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
    // height: 100%;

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