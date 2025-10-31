<template>
  <div class="page">

    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">名称：</label>
          <Input v-model="seachInput.pagename"></Input>
        </div>

      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click=search()>查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
        </div>
      </div>



    </div>
<!--  -->
    <div class="body">
      <Table :loading="tableloading" @on-current-change="handleRowChange" @on-selection-change="handleSelectRow"
      :height="tableHeight"
        highlight-row :data="tableData" :columns="tableColumns" class="tableClass">
        <template #action="{ row, index }">
          <!-- <Button type="primary" size="small" style="margin-right: 5px" >{{row.icon}}</Button> -->
          <Icon :type="row.icon" size="25" v-if="row.con != ''"></Icon>

        </template>
      </Table>
      <div class="page_fy">
        <div class="pages">
          <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>

        </div>

      </div>
    </div>


    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="530">
      <div class="modal-body">
    

        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>页面名称：</label>
              <Input v-model="formData.pagename"></Input>
            </div>

          </div>

    


        

        
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>排序权重：</label>
              <InputNumber class="input" min="0" v-model="formData.show_weight"></InputNumber>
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
import CryptoJS from 'crypto-js';
export default {

  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: 'img/shangchuan.png',
      modal: false,
      modal_title: "",
      add_button: false,  //按钮防抖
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
          title: "页面名称",
          key: "title",
          align: "center",
          Width: 100,

        },
        {
          title: "路由名称",
          key: "name",
          align: "center",
          Width: 100,
        },
        {
          title: "路由路径",
          key: "path",
          align: "center",
          Width: 100,
        },
        {
          title: "图标",
          key: "icon",
          align: "center",
          slot: 'action',
          Width: 100,
        },



      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tableheight:450,
      tablecheckRow: [],  //多选框列表数据
      tableRow: [], // 当前选中的行
      formData: {
        pagename: '',
        routername: '',
        routerpath: '',
        type: "1",  //1字体图标 2图片
        img: '',
        show_weight: 0,
      },
      Menudata: [],     // 导航栏数据
      Three_Select: [],      //导航栏选中
      Parent_SelectId: 0,  //当前选中的父级菜单id
      Input_PageName: '',  //输入框现实的文本
      Menu_Type: 0,  // 一级导航 二级 三级  1 2 3
      seachInput: {
        pagename: '',//页面名称

      },
    




    };
  },

  mounted() {



  },
  created() {
    this.search();
    this.GetMenuChild();

  },

  methods: {
    //查询
    search() {
      this.GetMenuChild();
      this.tableloading = true;
      this.tableData = [];
      var data = {
        page: this.page,
        pagesize: this.pagesize,
        ...this.seachInput

      }
      this.$axios.get('api/UserMenu/GetList',
        {
          params: data,
        }
      )
        .then(response => {
          if (response.data.ret === 1) {

            this.tableData = response.data.data.result;
            this.total = response.data.data.total;



          }
        })
        .catch(error => {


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
        pagename: '',
        routername: '',
        routerpath: '',
        type: "1",  //1字体图标 2图片
        img: '',
        show_weight: 0,
      };


    },
    //修改按钮点击事件
    Edite() {

      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改";
      this.formData.pagename = this.tableRow.title;
      this.formData.routername = this.tableRow.name;
      this.formData.routerpath = this.tableRow.path;
      this.Parent_SelectId = this.tableRow.parent;
      this.formData.type = this.tableRow.icon == null ? "2" : "1";
      this.Menu_Type = this.tableRow.icon == null && this.tableRow.menu_Img == null ? 0 : 1;
      this.formData.img = this.tableRow.icon == null ? this.tableRow.menu_Img : this.tableRow.icon;
      this.formData.show_weight = this.tableRow.show_weight == null ? 0 : this.tableRow.show_weight;
      this.Input_PageName = this.tableRow.parenttitle;


    },
    //删除按钮点击事件
    Delete() {

      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      var data = {
        id: this.tableRow.id
      }

      this.$Modal.confirm({
        title: '提示',
        content: '<p>您确认要删除这条数据吗？</p>',
        loading: true,
        onOk: () => {

          this.$axios.post('api/UserMenu/Delete',
            data
          )
            .then(response => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.search();
                this.tableRow = [];
              }
            })
            .catch(error => {


            })
            .finally(() => {
              this.$Modal.remove();
            });



        }
      });


    },

    // 弹窗添加按钮点击事件
    modal_add() {

      this.add_button = true;

      var data = {
        ...this.formData,
        Parent_SelectId: this.Parent_SelectId,
        Menu_Type: this.Menu_Type


      }

      this.$axios.post('api/UserMenu/AddMenu',
        data
      )
        .then(response => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search();
            this.formData = {
              pagename: '',
              routername: '',
              routerpath: '',
              type: "1",  //1字体图标 2图片
              img: '',
            };

            this.tableRow = [];
          }
        })
        .catch(error => {


        })
        .finally(() => {
          this.add_button = false;
        });


    },

    // 弹窗保存按钮添加点击事件
    modal_save() {

      this.add_button = true;

      var data = {
        ...this.formData,
        Parent_SelectId: this.Parent_SelectId,
        Menu_Type: this.Menu_Type,
        id: this.tableRow.id
      }

      this.$axios.post('api/UserMenu/Edit',
        data
      )
        .then(response => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.search();
            this.formData = {
              password: '',
              account: '',
              name: '',
              sex: "1",
              phone: '', //手机号
              mailbox: '',//邮箱

            };

            this.tableRow = [];
          }
        })
        .catch(error => {


        })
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
        this.tableheight = 650;
      }
      else {
        this.tableheight = 450;
      }
      this.search();
    },
    // 导航树型组件的点击事件
    Three_on_select(value) {
      if (value.length === 0) {
        return;
      }


      if (value[0].type == 3) {
        this.$Message.error("无法给三级菜单添加子页面！");
        return;
      }

      this.Menu_Type = value[0].type;

      this.Input_PageName = value[0].title;
      this.Parent_SelectId = value[0].id;
      this.Three_Select = value;
    },

    //上传图片
    unloadimg() {
      const token = this.$getCache("token");
      // 由于比较特殊 就用原生的上传了
      var fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.style.display = 'none';
      var _this = this;
      fileInput.addEventListener('change', function () {
        var file = this.files[0];

        // 创建 XMLHttpRequest 对象
        var xhr = new XMLHttpRequest();
        xhr.open('POST', _this.baseurl + 'api/file/Upload', true);

        // 设置请求头
        xhr.setRequestHeader('Token', token);

        // 创建 FormData 对象，用于发送文件数据
        var formData = new FormData();
        formData.append('file', file);

        // 监听上传进度
        xhr.upload.onprogress = function (event) {
          if (event.lengthComputable) {
            var percentComplete = (event.loaded / event.total) * 100;
            console.log('上传进度：' + percentComplete.toFixed(2) + '%');
          }
        };

        // 监听请求完成
        xhr.onload = function () {
          var result = JSON.parse(xhr.responseText);
          if (xhr.status === 200) {
            _this.$Message.success('上传成功!');
            if (result.ret == 1) {
              _this.backgroundImageUrl = _this.$axios.defaults.baseURL + result.data;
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
    // 获取导航栏树数据
    GetMenuChild() {
      this.$axios.get('api/UserMenu/GetMenuChild'
      )
        .then(response => {
          if (response.data.ret === 1) {
            this.Menudata = response.data.data.menudata;




          }
        })
        .catch(error => {


        })
        .finally(() => {

        });
    }


  },
  computed: {
    tableHeight() {
      return this.pagesize > 10 ? this.tableheight : undefined;
    }
  }
};
</script>

<style lang="less" scoped>
.page {}

.title {
  background-color: #515a6e;
}

.modal-body {

  height: 400px;

  .upload {
    width: 150px;
    height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 3px dashed #DDDDDD;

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
    width: 42%;
    height: 100%;
    // border-right: 3px solid #D8D8D8;
    overflow-y: auto;
  }

  /* Webkit 浏览器（Chrome、Safari等）*/
  .modal-body-left::-webkit-scrollbar {

    height: 6px;
    width: 5px;
  }

  .modal-body-left::-webkit-scrollbar-thumb {

    background-color: #BFC1C4;


  }

  .modal-body-left::-webkit-scrollbar-track {
    background-color: transparent;
    /* 设置轨道颜色 */
    //#D8D8D8
    background-color: #D8D8D8;
  }

  .modal-body-right {
    float: left;
    width: 58%;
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

      font-size: 14px;
      width: 150px;
      text-align: right;

    }


    // Input {

    //   height: 28px;
    //   width: 120px;
    // }
    .input {
      max-width: 80px;
      // min-width: 50px;
    }
  }
}
</style>