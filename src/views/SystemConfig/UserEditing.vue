<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">用户名称：</label>
          <Input size="small" v-model="seachInput.username"></Input>
        </div>
        <div class="filter">
          <label for="">用户名：</label>
          <Input size="small" v-model="seachInput.account"></Input>
        </div>
        <div class="filter">
          <label for="">手机号：</label>
          <Input size="small" v-model="seachInput.phone"></Input>
        </div>

        <div class="filter">
          <label for="">邮箱：</label>
          <Input size="small" v-model="seachInput.mailbox"></Input>
        </div>
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
          <Button type="primary" icon="md-build" v-if="User_Permission" @click="MenuEdete()">编辑用户菜单权限</Button>
        </div>
      </div>
    </div>

    <div class="body">
      <Table size="small" :loading="tableloading" @on-current-change="handleRowChange"
        @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
        class="tableClass" :height="tableHeight"></Table>
      <div class="page_fy">
        <div class="pages">
          <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
        </div>
      </div>
    </div>

    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="700">
      <div class="modal-body">
        <div class="modal-body-left">
          <!-- 
          <Upload :action="baseurl + 'api/file/Upload'" class="upload" 
          :format="['jpg','jpeg','png']"
          show-upload-list="true"
          >
            <div class="Unloadimg-Input">
        
            </div>
          </Upload> -->

          <div class="upload" @click="unloadimg">
            <img class="Unloadimg-Input" :src="backgroundImageUrl" />
          </div>

          <Button type="primary" @click="backgroundImageUrl = 'img/shangchuan.png'"
            style="margin-top: 12px">删除照片</Button>
        </div>

        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>用户名称：</label>
              <Input size="small" v-model="formData.name"></Input>
            </div>

            <div class="modal-filter">
              <label style="width: 80px"> <i>*</i>性别:</label>
              <RadioGroup style="width: 150px" v-model="formData.sex">
                <Radio class="Radio-Class" label="1">男</Radio>
                <Radio class="Radio-Class" label="2">女</Radio>
              </RadioGroup>
            </div>
          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>用户名：</label>
              <Input size="small" v-model="formData.account"></Input>
            </div>

            <div class="modal-filter">
              <label for=""><i>*</i>密码：</label>
              <Input size="small" v-model="formData.password" type="password" password placeholder=""></Input>
            </div>
          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">邮箱：</label>
              <Input size="small" v-model="formData.mailbox"></Input>
            </div>

            <div class="modal-filter">
              <label for=""><i>*</i>手机号：</label>
              <Input size="small" v-model="formData.phone"></Input>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <Button type="primary" v-if="modal_title == '添加用户'" :loading="add_button" @click="modal_add">添加</Button>
        <Button type="primary" v-if="modal_title == '修改用户'" :loading="add_button" @click="modal_save">保存</Button>
      </template>
    </Modal>

    <Modal v-model="modal2" :title="modal2_title" :width="430">
      <div class="modal-body" style="height: 600px">
        <Tree show-checkbox :data="Menudata" @on-select-change="Three_on_select"></Tree>
        <!-- <div class="modal-body-left">

       
  

        </div> -->
      </div>

      <template #footer>
        <Button @click="this.modal2 = false">取消</Button>
        <!-- <Button type="primary" v-if="modal_title == '添加'" :loading="add_button" @click="modal_add">添加</Button> -->
        <Button type="primary" :loading="add_button2" @click="EditeUserMenu">保存</Button>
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
      modal2: false,
      modal_title: "",
      modal2_title: "编辑菜单权限",
      add_button: false, //按钮防抖
      add_button2: false, //按钮防抖
      tableloading: false,
      tableColumns: [
        // {
        //   type: "selection",
        //   width: 80,
        //   align: "center",
        // },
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
          title: "用户名称",
          key: "userName",
          align: "center",
          Width: 100,
        },
        {
          title: "用户名",
          key: "userNumber",
          align: "center",
          Width: 100,
        },
        {
          title: "手机号",
          key: "userPhone",
          align: "center",
          Width: 100,
        },
        {
          title: "邮箱",
          key: "userMailbox",
          align: "center",
          Width: 150,
        },
        {
          title: "性别",
          align: "center",
          width: 100,
          render: (h, params) => {
            let des = params.row.sex == 1 ? "男" : "女";
            return h("span", des);
          },
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "center",
          Width: 180,
        },
      ],
      page: 1,
      pagesize: 10,
      tableheight: 450,
      total: 0,
      tableData: [],
      tablecheckRow: [], //多选框列表数据
      tableRow: [], // 当前选中的行

      formData: {
        password: "",
        account: "",
        name: "",
        sex: "1",
        phone: "", //手机号
        mailbox: "", //邮箱
      },
      seachInput: {
        username: "", //用户名
        account: "", //用户名
        phone: "", //手机号
        mailbox: "", //邮箱
      },
      Menudata: [], // 导航栏数据
      User_Permission:false,//用户权限
    };
  },

  mounted() { },
  created() {
    console.log("测试");
    
    this.search();
    this.obtainUserPermissions();
  },

  methods: {

    obtainUserPermissions() {


      this.$axios
        .get("api/User/GetUserAuthority", {
        })
        .then((response) => {
          if (response.data.ret === 1) {
            if (response.data.data) {
              this.User_Permission = true;

            }

          }
        })
        .catch((error) => { })
        .finally(() => {
          this.tableloading = false;
        });

    },
    //查询
    search() {
      this.tableloading = true;
      this.tableData = [];
      var data = {
        page: this.page,
        pagesize: this.pagesize,
        ...this.seachInput,
      };
      this.$axios
        .get("api/User/GetList", {
          params: data,
        })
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
    // 获取编辑权限的接口
    GetUserMenuChild(id) {
      var data = {
        userid: id,
      };
      this.$axios
        .get("api/User/GetUserMenuChild", { params: data })
        .then((response) => {
          if (response.data.ret === 1) {
            this.Menudata = response.data.data.menudata;
            this.modal2 = true;
          }
        })
        .catch((error) => { })
        .finally(() => { });
    },

    //保存
    EditeUserMenu() {
      this.add_button2 = true;

      var Menudata = this.Menudata;
      var data = {
        Menudata: Menudata,

        userid: this.tableRow.userId,
      };

      this.$axios
        .post("api/User/UserMenuEdit", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal2 = false;
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button2 = false;
        });
    },
    //添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加用户";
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
      this.modal_title = "修改用户";
      this.formData.password = this.tableRow.passWord;
      this.formData.account = this.tableRow.userNumber;
      this.formData.name = this.tableRow.userName;
      this.formData.sex = this.tableRow.sex + "";
      this.formData.phone = this.tableRow.userPhone;
      this.formData.mailbox = this.tableRow.userMailbox;
      this.backgroundImageUrl =
        this.tableRow.img_url == null
          ? "img/shangchuan.png"
          : this.baseurl + this.tableRow.img_url;
    },
    //删除按钮点击事件
    Delete() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
    },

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
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });
        },
      });
    },

    MenuEdete() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }

      // alert(this.tableRow.userId);
      this.GetUserMenuChild(this.tableRow.userId);
    },

    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;

      var data = {
        ...this.formData,
        path:
          this.backgroundImageUrl == "img/shangchuan.png"
            ? ""
            : this.backgroundImageUrl.replace(this.baseurl || "", ""),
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
        .catch((error) => { })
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
            : this.backgroundImageUrl.replace(this.baseurl || "", ""),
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
        .catch((error) => { })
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
            // console.log('上传进度：' + percentComplete.toFixed(2) + '%');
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

  .modal-body-left {
    float: left;
    width: 100%;
    height: 100%;
    // border-right: 3px solid #D8D8D8;
    overflow-y: auto;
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
    width: 75%;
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