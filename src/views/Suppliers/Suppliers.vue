<template>
  <div class="page">
      <div class="header">
          <div class="Seach-Line">
              <div class="filter">
                  <label for="">供应商名称：</label>
                  <Input size="small" clearable v-model="seachInput.name"></Input>
              </div>
              <div class="filter">
                  <label for="">联系人：</label>
                  <Input size="small" clearable v-model="seachInput.contact"></Input>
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
      <div class="body">
          <Table size="small" :loading="tableloading" @on-current-change="handleRowChange"
                 @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
                 class="tableClass"></Table>
          <div class="page_fy">
              <div class="pages">
                  <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
                        @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
              </div>
          </div>
      </div>
      <Modal v-model="modal" :title="modal_title" :loading="loading" :width="600">
          <div class="modal-body content" style="height: 200px; ">
              <div class="modal-body-right">
                  <div class="modal-body-right-line">
                      <div class="modal-filter">
                          <label for=""><i>*</i>供应商名称：</label>
                          <Input size="small" clearable v-model="formData.name"></Input>
                      </div>
                      <div class="modal-filter">
                          <label for="">联系人：</label>
                          <Input size="small" clearable v-model="formData.contact"></Input>
                      </div>
                  </div>
                  <div class="modal-body-right-line">
                      <div class="modal-filter">
                          <label for="">手机号码：</label>
                          <Input size="small" clearable v-model="formData.phone_number"></Input>
                      </div>
                      <div class="modal-filter">
                          <label for="">邮箱地址：</label>
                          <Input size="small" clearable v-model="formData.email"></Input>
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
import CryptoJS from "crypto-js";

export default {
  data() {
      return {
          baseurl: this.$axios.defaults.baseURL,
          backgroundImageUrl: "img/shangchuan.png",
          modal: false,
          modal_title: "",
          add_button: false, //按钮防抖
          tableloading: false,
          page: 1,
          pagesize: 10,
          total: 0,
          tableData: [],
          tablecheckRow: [], //多选框列表数据
          tableheight: 450,
          tableRow: [], // 当前选中的行
          formData: {
              name: "",
              contact: "",
              phone_number: "",
              email: "",
              id: 0,
          },
          seachInput: {
              name: "",
              contact: "",
          },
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
                  title: "供应商名称",
                  key: "name",
                  align: "center",
              },
              {
                  title: "联系人",
                  key: "contact",
                  align: "center",
              },
              {
                  title: "手机号码",
                  key: "phone_number",
                  align: "center",
              },
              {
                  title: "邮箱地址",
                  key: "email",
                  align: "center",
              },
              {
                  title: "创建人",
                  key: "CreateUserName",
                  align: "center",
                  width: 100,
              },
              {
                  title: "创建时间",
                  key: "CreateTime",
                  align: "center",
                  width: 180,
              },
          ],
      };
  },
  mounted() {
  },
  created() {
      this.search();
  },
  methods: {
      //查询
      search() {
          this.tableloading = true;
          var data = {
              page: this.page,
              pageSize: this.pagesize,
              ...this.seachInput,
          };
          this.$axios
             .post("api/Suppliers/GetList", data)
             .then((response) => {
                  if (response.data.ret === 1) {
                      this.tableData = response.data.data.result;
                      this.total = response.data.data.total;
                  }
              })
             .catch((error) => {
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
              name: "",
              contact: "",
              phone_number: "",
              email: "",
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
             .post("api/Suppliers/Add", data)
             .then((response) => {
                  if (response.data.ret === 1) {
                      this.$Message.success("添加成功！");
                      this.modal = false;
                      this.search();
                      this.formData = {
                          name: "",
                          contact: "",
                          phone_number: "",
                          email: "",
                          id: 0,
                      };
                      this.tableRow = [];
                  }
              })
             .catch((error) => {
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
          this.formData.name = this.tableRow.name;
          this.formData.id = this.tableRow.id;
          this.formData.contact = this.tableRow.contact;
          this.formData.phone_number = this.tableRow.phone_number;
          this.formData.email = this.tableRow.email;
      },
      // 弹窗保存按钮添加点击事件
      modal_save() {
          this.add_button = true;
          var data = {
              ...this.formData,
          };
          this.$axios
             .post("api/Suppliers/Edite", data)
             .then((response) => {
                  if (response.data.ret === 1) {
                      this.$Message.success("修改成功！");
                      this.modal = false;
                      this.tableRow = [];
                      this.formData = {
                          name: "",
                          contact: "",
                          phone_number: "",
                          email: "",
                          id: 0,
                      };
                      this.search();
                  }
              })
             .catch((error) => {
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
                     .post("api/Suppliers/delete", data)
                     .then((response) => {
                          if (response.data.ret === 1) {
                              this.$Message.success("删除成功！");
                              this.search();
                              this.tableRow = [];
                          }
                      })
                     .catch((error) => {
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
          if (this.pagesize > 10) {
              this.tableheight = 630;
          } else {
              this.tableheight = 450;
          }
          this.search();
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