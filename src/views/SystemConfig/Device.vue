<template>
  <div class="page">

    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">用户名：</label>
          <Input></Input>
        </div>
        <div class="filter">
          <label for="">姓名：</label>
          <Input></Input>
        </div>
        <div class="filter">
          <label for="">手机号：</label>
          <Input></Input>
        </div>

        <div class="filter">
          <label for="">邮箱：</label>
          <Input></Input>
        </div>
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search">查询</Button>
          <Button type="success" icon="md-add-circle">添加</Button>
          <Button type="warning" icon="md-create">修改</Button>
          <Button type="error" icon="md-close-circle">删除</Button>
          <Button type="primary" icon="ios-cloud-upload">导入</Button>
          <Button type="primary" icon="ios-download-outline">导出</Button>
          <Button type="primary" icon="md-camera">人员二维码</Button>


        </div>


      </div>
 


    </div>

    <div class="body">
 
        <Table
        :loading="showUpload"
        @on-current-change="handleRowChange"
        @on-selection-change="handleSelectRow"
        highlight-row
        :data="tableData"
        :columns="tableColumns"
        class="tableClass"
   
 
      ></Table>


      <div class="page_fy">
        <div class="pages">
          <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>

        </div>

      </div>
    </div>
  </div>
</template>

<script>
export default {

  data() {
    return {
      tableColumns: [
        {
          type: "selection",
          width: 50,
        },
        {
          type: "index2",
          title: "序号",
          key: "xuhao",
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
          fieldCode: "UserName",
          key: "name",
          minWidth: 100,
        },
      {
          title: "操作",
          width:200,
          
          fieldCode: "isRegisterWeCom",
          key: "isRegisterWeCom",
          render: (h, params) => {
            let des = params.row.isRegisterWeCom == 1? "样式2":"样式1";
            return h("span",des);
          },
        },
       
    
     
      ],

    };
  },

  mounted() {

  },

  methods: {

  },
};
</script>

<style lang="less" scoped>
.page {
  // background-color: #ccc;
}
</style>