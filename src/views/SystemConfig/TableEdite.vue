<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">列表名称：</label>
          <Input></Input>
        </div>
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()"
            >查询</Button
          >
        </div>
      </div>
    </div>

    <div class="body">
      <!-- :height="tableHeight" -->
      <Table
        :loading="tableloading"
        @on-current-change="handleRowChange"
        @on-selection-change="handleSelectRow"
        highlight-row
        :data="tableData"
        :columns="tableColumns"
        class="tableClass"
      >
        <template #button="{ row }">
          <Button
            type="primary"
            size="small"
            style="margin-right: 5px"
            @click="click_from(row)"
            >操作</Button
          >
        </template>
      </Table>
      <div class="page_fy">
        <div class="pages">
          <Page
            :total="total"
            :current="page"
            @on-change="changePage"
            show-elevator
            show-sizer
            show-total
            @on-page-size-change="handlePageSize"
            :page-size-opts="[10, 20, 30, 40, 100]"
          ></Page>
        </div>
      </div>
    </div>

    <Modal v-model="modal" title="操作" :loading="loading" :width="1000">
      <div class="modal-body">
        <div class="modal-body-Right">
          <div class="modal-body-Right-top">
            <label for=""> 所有字段 </label>
            <label style="float: right" for="">个</label>
            <label class="sum_label" for=""
              >/{{ this.ShowMenuData.length }}</label
            >
            <label class="select_label" for="">{{
              this.ShowMenuDataTwo.length
            }}</label>
            <label class="yixuan" for=""> 已经添加</label>
          </div>

          <div class="modal-body-Right-body">
            <div class="modal-body-Right-body-title">未添加字段</div>
            <div class="modal-body-Right-body-center">
              <div
                class="modal-body-Right-body-center-item"
                v-for="items in ShowMenuData"
                :key="items.id"
                @click="table_click(items)"
              >
                {{ items.checkName }}
              </div>

              <div class="zanwu" v-if="ShowMenuData.length == 0" for="">
                暂无数据
              </div>
            </div>
          </div>
        </div>

        <div class="modal-body-Right2">
          <div class="modal-body-Right2-item">
            <div class="filter">
              <label for="">字段名称：</label>
              <Input v-model="Select_Fileds.key" disabled="false"></Input>
            </div>
          </div>

          <div class="modal-body-Right2-item">
            <div class="filter">
              <label for="">表头名称：</label>
              <Input v-model="Select_Fileds.title"></Input>
            </div>
          </div>

          <div class="modal-body-Right2-item">
            <div class="filter">
              <label for="">列表宽度：</label>
              <div class="InputNumber">
                <InputNumber
                  v-model="Select_Fileds.width"
                  class="InputNumber"
                ></InputNumber>
              </div>
            </div>
          </div>

          <div class="modal-body-Right2-item">
            <div class="filter">
              <label for="">文本方向：</label>
              <Select v-model="Select_Fileds.algin" style="min-width: 150px">
                <Option
                  v-for="item in cityList"
                  :value="item.value"
                  :key="item.value"
                  >{{ item.label }}</Option
                >
              </Select>
            </div>
          </div>

          <div class="modal-body-Right2-item">
            <div class="filter">
              <label for="">排序位置：</label>
              <InputNumber
                v-model="Select_Fileds.sort"
                :min="0"
                style="margin-right: 18px"
              />
              <Checkbox v-model="Select_Fileds.hides">启用</Checkbox>
            </div>
          </div>

          <div class="modal-body-Right2-item">
            <div class="filter">
              <Button
                type="primary"
                style="width: 200px; margin-top: 50px"
                @click="save_filds"
                >保存</Button
              >
            </div>

            <div class="filter">
              <Button
                type="error"
                style="width: 200px; margin-top: 50px"
                @click="delete_filds"
                >删除</Button
              >
            </div>
          </div>
        </div>

        <div class="modal-body-Right">
          <div class="modal-body-Right-top">
            <label for=""> 列表显示的字段 </label>
            <label style="float: right" for="">个</label>
            <label class="sum_label" for="">/32</label>
            <label class="select_label" for="">{{
              this.ShowMenuDataTwo.length
            }}</label>
            <label class="yixuan" for=""> 已经添加</label>
          </div>

          <div class="modal-body-Right-body">
            <div class="modal-body-Right-body-title">选中可编辑</div>
            <div class="modal-body-Right-body-center" ref="scrollContainer">
              <div
                class="modal-body-Right-body-center-item"
                v-for="items in ShowMenuDataTwo"
                :key="items.id"
                @click="table_click(items)"
              >
                {{ items.checkName }}
              </div>

              <div class="zanwu" v-if="ShowMenuDataTwo.length == 0" for="">
                暂无数据
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <Button
          type="primary"
          v-if="modal_title == '添加'"
          :loading="add_button"
          @click="modal_add"
          >添加</Button
        >
        <Button
          type="primary"
          v-if="modal_title == '修改'"
          :loading="add_button"
          @click="modal_save"
          >保存</Button
        >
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
      modal: false,
      modal_title: "",
      add_button: false, //按钮防抖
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
          title: "表名",
          key: "tablename",
          align: "center",
          Width: 180,
        },
        {
          title: "字段数",
          key: "tablesize",
          align: "center",
          Width: 180,
        },
        {
          title: "操作",

          slot: "button",
          Width: 180,
          align: "center",
        },
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tablecheckRow: [], //多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行
      // fileds_key: "", //字段名
      cityList: [
        {
          value: "left",
          label: "向左",
        },
        {
          value: "right",
          label: "向右",
        },
        {
          value: "center",
          label: "居中",
        },
      ],
      ShowMenuData: [], //左边边展示菜单的数据
      ShowMenuDataTwo: [], //右边展示菜单的数据
      Select_Fileds: {
        width: 0,
        title: "",
        key: "",
        algin: "",
        sort: 0,
        hides: true,
        id: 0,
      }, //当前选中的字段
      select_table: "", //当前选中的列表
      fieldSelectedRow: null, //字段选中的行
    };
  },

  mounted() {},
  created() {
    this.search();
  },

  methods: {
    save_filds() {
      // if (this.Select_Fileds.id == 0) {
      //   this.$Message.error("请选择一个字段！");
      //   return;
      // }
      var data = {
        ...this.Select_Fileds,
        tablename: this.fieldSelectedRow.tablename,
      };
      this.$axios
        .post("api/TableEdite/Savefileds", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.field_init(this.select_table);
          }
        })
        .catch((error) => {})
        .finally(() => {});
    },

    delete_filds() {
      // if (this.Select_Fileds.id == 0) {
      //   this.$Message.error("请选择一个字段！");
      //   return;
      // }
      var data = {
        ...this.Select_Fileds,
        tablename: this.fieldSelectedRow.tablename,
      };
      this.$axios
        .post("api/TableEdite/deletefileds", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("操作成功！");
            this.Select_Fileds = {
              width: 0,
              title: "",
              key: "",
              algin: "",
              sort: 0,
              hides: true,
              id: 0,
            };
            this.field_init(this.select_table);
          }
        })
        .catch((error) => {})
        .finally(() => {});
    },

    table_click(items) {
      this.Select_Fileds = items;
      console.log(items);
      if (!this.Select_Fileds.title) {
        // this.Select_Fileds.title = this.Select_Fileds.key;
        this.Select_Fileds.algin = "center";
        this.Select_Fileds.width = "180";
        this.Select_Fileds.hides = true;

        var max = this.ShowMenuDataTwo.filter((p) => p.sort);
        this.Select_Fileds.sort = this.ShowMenuDataTwo.length + 1;
      }
    },
    field_init(tablename) {
      this.select_table = tablename;
      var data = {
        tablename: tablename,
      };
      this.$axios
        .get("api/TableEdite/Field_Details", {
          params: data,
        })
        .then((response) => {
          if (response.data.ret === 1) {
            this.modal = true;
            this.ShowMenuData = response.data.data.result;
            this.ShowMenuDataTwo = response.data.data.resultTwo;

            this.$nextTick(() => {
              const scrollContainer = this.$refs.scrollContainer;
              if (scrollContainer) {
                // 设置滚动条滚动到最底部
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
              }
            });
          }
        })
        .catch((error) => {})
        .finally(() => {});
    },

    click_from(rwo) {
      this.fieldSelectedRow = rwo;

      this.field_init(rwo.tablename);
    },
    //查询
    search() {
      this.tableloading = true;
      var data = {
        page: this.page,
        pagesize: this.pagesize,
      };
      this.$axios
        .post("api/TableEdite/Seach", {
          params: data,
        })
        .then((response) => {
          if (response.data.ret === 1) {
            this.tableData = response.data.data;
            // this.total = response.data.data.total;
          }
        })
        .catch((error) => {})
        .finally(() => {
          this.tableloading = false;
        });
    },
    //添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      this.formData = {
        password: "",
        account: "",
        name: "",
        sex: "1",
        phone: "", //手机号
        mailbox: "", //邮箱
      };
    },
    //修改按钮点击事件
    Edite() {
      // alert(JSON.stringify(this.tableRow));
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改";
      this.formData.password = this.tableRow.passWord;
      this.formData.account = this.tableRow.userNumber;
      this.formData.name = this.tableRow.userName;
      this.formData.sex = this.tableRow.sex + "";
      this.formData.phone = this.tableRow.userPhone;
      this.formData.mailbox = this.tableRow.userMailbox;
      this.backgroundImageUrl =
        this.tableRow.img_url == null
          ? "img/shangchuan.png"
          : this.tableRow.img_url;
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
            userid: this.tableRow.userId,
          };

          this.$axios
            .post("api/User/Delete", data)
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.search();
                this.tableRow = [];
              }
            })
            .catch((error) => {})
            .finally(() => {
              this.$Modal.remove();
            });
        },
      });
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;

      var data = {
        ...this.formData,
        path:
          this.backgroundImageUrl == "img/shangchuan.png"
            ? ""
            : this.backgroundImageUrl,
      };

      this.$axios
        .post("api/User/AddUser", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search();
            this.formData = {
              password: "",
              account: "",
              name: "",
              sex: "1",
              phone: "", //手机号
              mailbox: "", //邮箱
            };

            this.tableRow = [];
          }
        })
        .catch((error) => {})
        .finally(() => {
          this.add_button = false;
        });
    },

    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;

      var data = {
        ...this.formData,
        path:
          this.backgroundImageUrl == "img/shangchuan.png"
            ? ""
            : this.backgroundImageUrl,
        userid: this.tableRow.userId,
      };

      this.$axios
        .post("api/User/Edit", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.search();
            this.formData = {
              password: "",
              account: "",
              name: "",
              sex: "1",
              phone: "", //手机号
              mailbox: "", //邮箱
            };

            this.tableRow = [];
          }
        })
        .catch((error) => {})
        .finally(() => {
          this.add_button = false;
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

    //上传图片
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
.page {
}

.title {
  background-color: #515a6e;
}

.modal-body {
  height: 600px;
  width: 100%;

  .modal-body-Left {
    float: left;
    width: 440px;
    height: 100%;
    overflow-y: auto;
    position: relative;

    .modal-body-Left-item {
      margin-bottom: 20px;

      .modal-body-Left-item-tilte {
        width: 100%;
        margin-bottom: 15px;
        color: rgb(38, 38, 38);
        font-size: 15px;
      }

      .modal-body-Left-item-items {
        width: 100%;
        margin-bottom: 20px;
      }
    }
  }

  .modal-body-Right {
    float: left;
    width: 300px;
    height: 100%;

    // background-color: red;
    .modal-body-Right-top {
      height: 50px;
      width: 90%;
      float: right;

      label {
        line-height: 50px;
        color: rgb(38, 38, 38);
        font-size: 16px;
      }

      .yixuan {
        float: right;
        margin-right: 10px;
      }

      .select_label {
        float: right;
        color: rgb(45, 140, 240);
      }

      .sum_label {
        float: right;
        margin-right: 5px;
      }
    }

    .modal-body-Right-body {
      width: 90%;
      float: right;
      height: 350px;

      // background-color: red;
      .modal-body-Right-body-title {
        width: 100%;
        height: 35px;
        background-color: #f8f8f9;
        color: #515a6e;
        font-size: 12px;
        line-height: 35px;
        padding-left: 10px;
        font-weight: 700;
        border-bottom: 1px solid #e8eaec;
      }

      .modal-body-Right-body-center {
        width: 100%;
        height: 500px;
        overflow-y: auto;
        position: relative;

        .modal-body-Right-body-center-item {
          width: 100%;
          height: 45px;
          line-height: 45px;
          padding-left: 10px;
          border-bottom: 1px solid #e8eaec;
        }

        .modal-body-Right-body-center-item:hover {
          background-color: #f5f6f7;
          color: #ffffff;
          cursor: pointer;
        }

        .zanwu {
          width: 100%;
          text-align: center;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
      }
    }
  }

  .InputNumber {
    width: 160px;
    // margin-right: 18px;
  }

  .modal-body-Right2 {
    width: 300px;
    height: 100%;
    background-color: #ffffff;
    float: left;
    margin-left: 20px;
    border: 1px solid #ccc;

    .modal-body-Right2-item {
      width: 100%;
      height: 50px;
    }
  }

  ::-webkit-scrollbar {
    width: 12px;
  }
}
</style>