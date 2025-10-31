<template>
  <div class="page">

    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">名称：</label>
          <Input size="small" v-model="seachInput.pagename"></Input>
        </div>

      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click=search()>查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
          <Button type="primary" @click="model_edit()">编辑模块</Button>
          <Button type="primary" icon="md-create" @click="AddFunction()">编辑菜单功能权限</Button>
        </div>
      </div>



    </div>

    <div class="body">

      <Table :loading="tableloading" @on-current-change="handleRowChange" @on-selection-change="handleSelectRow"
        highlight-row :data="tableData" :columns="tableColumns" class="tableClass">
        <template #action="{ row, index }">

          <Icon :type="row.icon" size="25" v-if="row.con != ''"></Icon>

          <img style="width: 25px; height: 25px; margin-top: 0px; vertical-align: middle;" :src="baseurl + row.menu_Img"
            v-if="row.menu_Img != 'null' && row.menu_Img !== '' && row.menu_Img != null">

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
        <div class="modal-body-left">

          <Tree :data="Menudata" @on-select-change="Three_on_select"></Tree>


        </div>

        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">父级名称：</label>
              <Input size="small" v-model="Input_PageName" disabled></Input>
            </div>

          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>页面名称：</label>
              <Input size="small" v-model="formData.pagename"></Input>
            </div>

          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">路由名称：</label>
              <Input size="small" v-model="formData.routername" :disabled="Menu_Type === 1"></Input>
            </div>
          </div>


          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">路由路径：</label>
              <Input size="small" v-model="formData.routerpath" :disabled="Menu_Type === 1"></Input>
            </div>
          </div>







          <transition name="fade">
            <div class="modal-body-right-line" v-if="Menu_Type === 1">
              <div class="modal-filter" style="width: 270px;">
                <label style="width: 120px; margin-left: 0px;">图标类型：</label>
                <RadioGroup style="width: 250px;" v-model="formData.type">
                  <Radio class="Radio-Class" label="1">字体图标</Radio>
                  <Radio class="Radio-Class" label="2">图片</Radio>
                </RadioGroup>
              </div>
            </div>
          </transition>

          <!-- <transition name="fade"> -->
          <div class="modal-body-right-line" v-if="Menu_Type === 1 && formData.type == '1'">
            <div class="modal-filter">
              <label for="">路径：</label>
              <Input size="small" v-model="formData.img"></Input>
            </div>
          </div>
          <!-- </transition> -->


          <div class="modal-body-right-line" v-if="Menu_Type === 1 && formData.type == '2'">
            <div class="modal-filter2">
              <!-- <label for="">上传图片：</label> -->
              <img @click="unloadimg" class="MenuImg" :src="backgroundImageUrl">
              <Button v-if="backgroundImageUrl == 'img/shangchuan.png'" @click="unloadimg" type="primary"
                icon="ios-cloud-upload">点击上传图片</Button>
              <Button v-if="backgroundImageUrl != 'img/shangchuan.png'"
                @click="this.backgroundImageUrl = 'img/shangchuan.png'" type="error"
                icon="ios-trash-outline">点击删除图片</Button>



            </div>
          </div>



          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>排序权重：</label>
              <InputNumber size="small" class="input" min="0" v-model="formData.show_weight"></InputNumber>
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


    <Modal v-model="modal3" :title="modal_title2" :loading="loading" :width="530">
      <div class="modal-body">
        <div class="modal-body-left">

          <Tree :data="Menudata_function" @on-select-change="FunctionThree_on_select"></Tree>


        </div>

        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">页面名称：</label>
              <Input size="small" v-model="PageNmaes" disabled></Input>
            </div>

          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">功能名称：</label>
              <Input size="small" v-model="FunctionFrom.name"></Input>
            </div>

          </div>


          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">接口标识：</label>
              <Input size="small" v-model="FunctionFrom.symbol"></Input>
            </div>

          </div>


          <div class="modal-body-right-line" style="padding: 0 35px;margin-top: 20px;">

            <Button style="float: right;margin-left: 20px;" type="warning" v-if="GetBools" icon="md-create"
              :loading="add_button3" @click="Function_modal_Edite">修改</Button>
            <Button style="float: right;" type="error" v-if="GetBools" icon="md-close-circle" 
              @click="Function_modal_Delete">删除</Button>

          </div>

        </div>


      </div>

      <template #footer>
        <Button @click="this.modal3 = false">关闭</Button>
        <Button type="primary" v-if="modal_title2 == '编辑菜单功能权限' && GetBool" :loading="add_button3"
          @click="Function_modal_add">添加</Button>
      </template>
    </Modal>

    <Modal v-model="modal2" title="模块编辑" :width="350">
      <div class="modal-body" style="height: 250px;">

        <Tabs value="name1" :animated="false" :style="{ overflow: isTag ? 'visible' : 'hidden' }">



          <TabPane label="编辑" name="name1">

            <div class="modal-body-right-line">
              <div class="modal-filter">
                <label for="">选择模块：</label>
                <!-- <Input v-model="Input_PageName" disabled></Input> -->
                <Select size="small" class="searchSelect" v-model="edite.id" filterable @on-change="seachSelectChangge">
                  <Option v-for="item in MenuOneList" :value="item.id" :key="item.id">{{ item.value }}</Option>
                </Select>
                <!-- <Input v-model="Input_PageName" disabled></Input> -->
              </div>

              <div class="modal-filter">
                <label for="">修改名称：</label>
                <Input size="small" v-model="edite.menuname"></Input>
              </div>


            </div>

            <div class="modal-body-right-line">
              <div class="modal-filter">


                <label for="">排序顺序：</label>
                <Input size="small" v-model="edite.sort" type="number"></Input>

              </div>




            </div>

            <div class="modal-body-right-line">
              <div class="btnfiter">
                <Button type="warning" icon="md-create" @click="EditeOneMenu()">修改</Button>
                <div style="width: 20px;height: 100%;">

                </div>
                <Button type="error" icon="md-close-circle" @click="DeleteOneMenu()">删除</Button>
              </div>


            </div>





          </TabPane>


          <TabPane label="添加" name="name2">
            <div class="modal-body-right-line">
              <div class="modal-filter">
                <label for="">模块名称：</label>
                <Input size="small" v-model="add.menuname"></Input>
              </div>

            </div>


            <div class="modal-body-right-line">
              <div class="modal-filter">


                <label for="">排序顺序：</label>
                <Input size="small" v-model="add.sort" type="number"></Input>

              </div>




            </div>
            <div class="modal-body-right-line">
              <div class="btnfiter">
                <Button type="success" icon="md-add-circle" :loading="add_button2" @click="AddOne_Menu()">添加</Button>


              </div>


            </div>


          </TabPane>

        </Tabs>






      </div>

      <template #footer>
        <Button @click="this.modal2 = false">关闭</Button>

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
      modal2: false,
      modal3: false,
      modal_title: "",
      modal_title2: "",
      add_button: false,  //按钮防抖
      add_button2: false,  //按钮防抖
      add_button3: false,  //按钮防抖
      buttond: false,  //按钮防抖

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
          title: "父级",
          key: "parent_title",
          align: "center",
          Width: 100,

        },
        {
          title: "所属模块",
          key: "model_title",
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
      tableheight: 450,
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
      Menudata_function: [],     // 功能导航栏数据
      Three_Select: [],      //导航栏选中
      function_Three_Select: [],      //功能导航栏选中
      Parent_SelectId: 0,  //当前选中的父级菜单id
      Input_PageName: '',  //输入框现实的文本
      Menu_Type: 0,  // 一级导航 二级 三级  1 2 3
      seachInput: {
        pagename: '',//页面名称

      },
      // 添加一级导航的请求参数
      add: {
        menuname: '',
        sort: 0,

      },
      edite: {
        id: 0,
        menuname: '',
        sort: 0,
      },
      isTag: true,

      MenuOneList: [],
      PageNmaes: '',
      FunctionFrom: {
        name: '',//功能名称
        symbol: '',
        page_id: 0,
        id: 0,


      },




    };
  },

  mounted() {



  },
  created() {
    this.search();
    this.GetMenuChild();
    this.GetRoleFunctionMenuChild();
    this.GetOneMenu();

  },

  methods: {
    // 弹窗添加按钮点击事件
    Function_modal_add() {

      if (this.FunctionFrom.page_id == 0) {
        this.$Message.error("请选择一个页面！");

        return;
      }




      this.add_button3 = true;
      var data = {
        ...this.FunctionFrom

      }

      this.$axios.post('api/SystemRole/AddPageFunction',
        data
      )
        .then(response => {
          if (response.data.ret === 1) {

            this.$Message.success("权限添加成功！");
            this.GetRoleFunctionMenuChild();

          }
        })
        .catch(error => {


        })
        .finally(() => {

          this.add_button3 = false;
        });


    },

    // 弹窗添加按钮点击事件
    Function_modal_Edite() {

      if (this.FunctionFrom.page_id == 0) {
        this.$Message.error("请选择一个页面！");

        return;
      }




      this.add_button3 = true;
      var data = {
        ...this.FunctionFrom

      }

      this.$axios.post('api/SystemRole/EditeFunction',
        data
      )
        .then(response => {
          if (response.data.ret === 1) {
            this.$Message.success("操作成功！");
            this.GetRoleFunctionMenuChild();

          }
        })
        .catch(error => {


        })
        .finally(() => {

          this.add_button3 = false;
        });


    },

    // 弹窗添加按钮点击事件
    Function_modal_Delete() {


      if (this.FunctionFrom.page_id == 0) {
        this.$Message.error("请选择一个页面！");

        return;
      }

      this.$Modal.confirm({
        title: '提示',
        content: '<p>您确认要删除吗？</p>',
        loading: true,
        onOk: () => {

          var data = {
            ...this.FunctionFrom

          }

          this.$axios.post('api/SystemRole/DeleteFunction',
            data
          )
            .then(response => {
              if (response.data.ret === 1) {
                this.$Message.success("操作成功！");
                this.GetRoleFunctionMenuChild();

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
    AddFunction() {
      this.modal3 = true;
      this.modal_title2 = "编辑菜单功能权限"

    },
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
      this.backgroundImageUrl = '';


    },
    //修改按钮点击事件
    Edite() {

      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }

      var data = {
        parent_id: this.tableRow.parent_id,

      }
      this.backgroundImageUrl = '';



      this.$axios.get('api/UserMenu/GetMenuChild', {
        params: data,
      }
      )
        .then(response => {
          if (response.data.ret === 1) {
            this.Menudata = response.data.data.menudata;

            this.modal = true;
            this.modal_title = "修改";
            this.formData.pagename = this.tableRow.title;
            this.formData.routername = this.tableRow.name;
            this.formData.routerpath = this.tableRow.path;

            if (response.data.data.selectmenu.type == 1) {
              this.Menu_Type = 1;
              this.formData.type = this.tableRow.icon == '' ? "2" : "1";
              this.formData.img = this.tableRow.icon == '' ? '' : this.tableRow.icon;

            }
            else {
              this.Menu_Type = 0;
            }



            this.formData.show_weight = this.tableRow.show_weight == null ? 0 : this.tableRow.show_weight;
            this.Input_PageName = this.tableRow.parenttitle;

            this.Input_PageName = response.data.data.selectmenu.title;
            this.Parent_SelectId = response.data.data.selectmenu.id;

            this.backgroundImageUrl = this.baseurl + this.tableRow.menu_Img;








          }
        })
        .catch(error => {


        })
        .finally(() => {

        });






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
    // 编辑模块点击事件
    model_edit() {
      this.modal2 = true;
    },




    // 弹窗添加按钮点击事件
    modal_add() {

      this.add_button = true;

      var data = {
        ...this.formData,
        Parent_SelectId: this.Parent_SelectId,
        Menu_Type: this.Menu_Type,
        url_img: this.backgroundImageUrl == 'img/shangchuan.png' ? "" : this.backgroundImageUrl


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
            this.backgroundImageUrl = '';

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
        id: this.tableRow.id,
        url_img: this.backgroundImageUrl == 'img/shangchuan.png' ? "" : this.backgroundImageUrl.replace(this.$axios.defaults.baseURL, "")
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
            this.backgroundImageUrl = '';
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
        this.tableheight = 630;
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

      if (value[0].type == 3 && this.modal_title == '修改') {
        this.$Message.error("无法更改到三级页面中！");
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


    // 导航树型组件的点击事件
    FunctionThree_on_select(value) {
      // if (value.length === 0) {
      //   return;
      // }

      this.FunctionFrom = {
        name: '',//功能名称
        symbol: '',
        page_id: 0,
        id: 0


      }
      this.PageNmaes = '';


      console.log(value);

      this.function_Three_Select = value;
      if (value[0].type != 3 && value[0].type != 4) {
        this.$Message.error("只能给页面添加功能权限！");
        this.PageNmaes = '';
        return;
      }


      this.PageNmaes = value[0].title;

      this.FunctionFrom.page_id = value[0].id;
      if (this.function_Three_Select[0].type == 4) {
        this.FunctionFrom.name = value[0].title;
      }

      this.FunctionFrom.id = value[0].id;
      this.FunctionFrom.symbol = value[0].symbol;
      console.log(this.function_Three_Select);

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
            // console.log('上传进度：' + percentComplete.toFixed(2) + '%');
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
    },

    // 获取功能菜单数据
    GetRoleFunctionMenuChild() {
      this.$axios.get('api/SystemRole/GetRoleFunctionMenuChild'
      )
        .then(response => {
          if (response.data.ret === 1) {
            this.Menudata_function = response.data.data.menudata;




          }
        })
        .catch(error => {


        })
        .finally(() => {

        });
    },

    AddOne_Menu() {
      this.add_button2 = true;

      var data = {
        ...this.add,


      }

      this.$axios.post('api/UserMenu/AddMenuOne',
        data
      )
        .then(response => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.GetOneMenu();

          }
        })
        .catch(error => {


        })
        .finally(() => {
          this.add_button2 = false;
          this.modal2 = false;
        });
    },
    GetOneMenu() {


      this.$axios.get('api/UserMenu/GetOneMenuList',

      )
        .then(response => {
          if (response.data.ret === 1) {
            this.MenuOneList = response.data.data;



          }
        })
        .catch(error => {


        })
        .finally(() => {

        });
    },
    EditeOneMenu() {


      if (this.edite.menuname == '') {
        this.$Message.error("请输入需要修改的名称！");
        return;
      }
      this.$Modal.confirm({
        title: '提示',
        content: `<p>您确认要修改为："${this.edite.menuname}"</p>`,
        loading: true,
        onOk: () => {

          var data = {
            ...this.edite
          }

          this.$axios.post('api/UserMenu/EditeOneMenu',
            data
          )
            .then(response => {
              if (response.data.ret === 1) {
                this.MenuOneList = response.data.data;
                this.$Message.success("修改成功！");
                this.GetOneMenu();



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


    DeleteOneMenu() {


      if (this.edite.id == 0) {
        this.$Message.error("请选择一行数据！");
        return;
      }
      this.$Modal.confirm({
        title: '提示',
        content: `<p>您确认要删除这条数据吗？</p>`,
        loading: true,
        onOk: () => {

          var data = {
            ...this.edite
          }

          this.$axios.post('api/UserMenu/DeleteOneMenu',
            data
          )
            .then(response => {
              if (response.data.ret === 1) {
                this.MenuOneList = response.data.data;
                this.$Message.success("删除成功！");
                var data = {
                  id: 0,
                  menuname: '',
                  sort: 0,
                };

                this.edite = data;
                this.GetOneMenu();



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

    seachSelectChangge(value) {

      this.edite.id = value;




    }



  },


  computed: {
    tableHeight() {
      return this.pagesize > 10 ? this.tableheight : undefined;
    },

    GetBool() {
      if (this.function_Three_Select == null) {
        return false;
      }

      if (this.function_Three_Select[0] != undefined && this.function_Three_Select[0].type == 3) {
        return true;
      }

      return false;

    },
    GetBools() {
      if (this.function_Three_Select == null) {
        return false;
      }

      if (this.function_Three_Select[0] != undefined && this.function_Three_Select[0].type == 4) {
        return true;
      }

      return false;

    }


  },
  watch: {
    backgroundImageUrl(newValue, oldValue) {



      // if(newValue =='img/shangchuan.png'){
      //   // this.formData.img ='';

      // }
      // else{
      //   this.formData.img = newValue;

      // }

      if (newValue != oldValue) {
        if (this.backgroundImageUrl == '') {
          this.backgroundImageUrl = 'img/shangchuan.png';
        }


      }



    }
  },
}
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
    // background-color: #ccc;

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

.modal-filter2 {
  height: 50px;
  width: 240px;
  display: flex;
  align-items: center;

  /* 垂直居中 */
  .MenuImg {
    width: 32px;
    height: 32px;
    margin-left: 60px;
    margin-right: 13px;
    // background-color: #2B85E4;
    // border: 1px #ccc so;

  }



}

.TagStyle {
  overflow: visible;
}

.btnfiter {
  width: 100%;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;

}
</style>