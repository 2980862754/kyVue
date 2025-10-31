<template>

  <div class="page">

    <div class="header">
      <div class="Seach-Line">
        <Form :model="formBaseItem">
          <FormItem class="form-item-info">
            <h4 style="display: inline-block;margin-right: 10px;">统计方式：</h4>
            <Select v-model="formBaseItem.productSelect" clearable style="width:200px">
              <Option v-for="item in cityList" :value="item.value" :key="item.value">{{ item.label }}</Option>
            </Select>
          </FormItem>
          <FormItem class="form-item-info">
            <h4 style="display: inline-block;margin-right: 10px;">统计参数：</h4>
            <Select v-model="formBaseItem.lineUnit" clearable style="width:200px">
              <Option v-for="item in cityList" :value="item.value" :key="item.value">{{ item.label }}</Option>
            </Select>
          </FormItem>
          <FormItem class="form-item-info">
            <h4 style="display: inline-block;margin-right: 10px;">统计时间：</h4>
            <Select v-model="formBaseItem.statisticalTime" clearable style="width:200px">
              <Option v-for="item in cityList" :value="item.value" :key="item.value">{{ item.label }}</Option>
            </Select>
          </FormItem>
          <FormItem class="form-item-info">
            <h4 style="display: inline-block;margin-right: 10px;">时间：</h4>
            <DatePicker v-model="formBaseItem.time" format="yyyy-MM-dd HH:mm.ss" type="daterange"
              placement="bottom-start" placeholder="Select date"
              style="width: 320px;position: relative; z-index: 1000;" />
          </FormItem>
          <div>
            <FormItem class="form-item-info">
              <Button type="success" icon="ios-search" @click="CheckData(formBaseItem)">查询</Button>
            </FormItem>
            <FormItem class="form-item-info">
              <Button type="primary" icon="ios-cloud-download" @click="Export(formBaseItem)">导出</Button>
            </FormItem>
          </div>
        </Form>

      </div>

    </div>


    <div style="height: 500px;width: 100%;">
      <h1>柱状图示例</h1>
      <StackColumnChart />

    </div>



    <div class="body">
      <Table size="small" :loading="tableloading" @on-current-change="handleRowChange"
        @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
        class="tableClass">
      </Table>
      <Page style="float: right; margin-top: 20px;margin-right: 20px;" :total="total" :current="page"
        @on-change="changePage" show-elevator show-sizer show-total @on-page-size-change="handlePageSize"
        :page-size-opts="[5, 20, 30, 40, 100]">
      </Page>
    </div>






  </div>
</template>

<script>
import StackColumnChart from '../../../src/components/StackColumnChart.vue';
export default {
  components: {
    StackColumnChart
  },
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: 'img/shangchuan.png',
      modal: false,
      modal2: false,
      modal_title: "",
      add_button: false,  //按钮防抖
      add_button2: false,  //按钮防抖
      tableloading: false,
      formBaseItem: {
        productSelect: "New York",
        lineUnit: "New York",
        statisticalTime: "年/月/日",
        outSn: "白班",
        inSn: "",
        time: []
      },
      chartOptions: {
        xAxis: [{
          data: ['Q1', 'Q2', 'Q3', 'Q4']
        }],
        series: [{
          name: 'Sales',
          type: 'bar',
          data: [650, 820, 710, 930]
        }]
      },
      cityList: [
        {
          value: 'New York',
          label: 'New York'
        },
        {
          value: 'London',
          label: 'London'
        },
        {
          value: 'Sydney',
          label: 'Sydney'
        },
        {
          value: 'Ottawa',
          label: 'Ottawa'
        },
        {
          value: 'Paris',
          label: 'Paris'
        },
        {
          value: 'Canberra',
          label: 'Canberra'
        }
      ],
      model: '',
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
        },
        {
          title: "用户名",
          key: "userNumber",
          align: "center",
        },
        {
          title: "姓名",
          key: "userName",
          align: "center",
        },
        {
          title: "工号",
          key: "worknumber",
          align: "center",
        },
        {
          title: "所属部门",
          key: "departmentname",
          align: "center",
        },
        {
          title: "手机号",
          key: "userPhone",
          align: "center",
        },
        {
          title: "维护人",
          key: "defender_name",
          align: "center",
        },
        {
          title: "维护时间",
          key: "createTime",
          align: "center",
        }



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
      Three_Select: [],      //导航栏选中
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

      MenuOneList: []




    };
  },

  mounted() {



  },
  created() {
    this.search();

  },

  methods: {
    CheckData() {
      console.log("aad");
    },

    Export() {

    },
    search() {
      this.tableloading = true;
      var requestData = {
        page: this.page,
        pagesize: this.pagesize,
        ...this.seachInput,
        is_client: 1
      };
      this.$axios
        .get("api/User/GetList", {
          params: requestData,
        })
        .then((response) => {
          if (response.data.ret === 1) {
            let a = response.data.data.result;
            this.tableData = [...a, ...a];
            this.total = response.data.data.total;
          }
        })
        .catch(() => { })
        .finally(() => {
          this.tableloading = false;
        });
    },
    handleBaseSelect(form) {
      console.log("form", form, form.time[0]);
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
        .catch(() => {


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
        .catch(() => {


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
            //var percentComplete = (event.loaded / event.total) * 100;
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


    seachSelectChangge(value) {

      this.edite.id = value;




    }



  },


  computed: {
    tableHeight() {
      return this.pagesize > 10 ? this.tableheight : undefined;
    },
    // formDataImg() {
    //   if (this.backgroundImageUrl === 'img/shangchuan.png') {
    //     return '';
    //   } else {
    //     return this.backgroundImageUrl;
    //   }
    // }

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

.form-item-info {
  display: inline-block;
  margin-right: 20px;
}

.btnfiter {
  width: 100%;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;

}
</style>