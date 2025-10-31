<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">异常名称：</label>

          <Cascader
            change-on-select
            size="small"
            v-model="errorSelect"
            :data="select_name"
          >
          </Cascader>
          <!-- <Select size="small" clearable filterable v-model="seachInput.AbnormalId">
            <Option v-for="(item, index) in select_name" :value="item.id" :label="item.title" :key="index">
            </Option>
          </Select> -->
        </div>
        <div class="filter">
          <label for="">备注：</label>
          <Input
            size="small"
            clearable
            v-model="seachInput.Remoks"
          ></Input>
        </div>
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button
            type="primary"
            icon="ios-search"
            @click="search()"
          >查询</Button>
          <Button
            type="warning"
            icon="md-create"
            @click="Edite()"
          >修改</Button>
          <Button
            type="error"
            icon="md-close-circle"
            @click="Delete()"
          >删除</Button>
          <Button
            type="primary"
            @click="exportExcel()"
          >导出</Button>
        </div>
      </div>
    </div>

    <div
      class="body_base"
      ref="bodyBase"
    >
      <Table
        size="small"
        :height="tableHeight"
        :loading="tableloading"
        @on-current-change="handleRowChange"
        @on-selection-change="handleSelectRow"
        highlight-row
        :data="tableData"
        :columns="tableColumns"
        class="tableClass"
      ></Table>
      <div
        class="page_paging"
        ref="pagePaging"
      >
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

    <Modal
      v-model="modal"
      :title="modal_title"
      :loading="loading"
      :width="600"
    >
      <div
        class="modal-body content"
        style="height: 80px; "
      >
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>状态：</label>

              <Cascader
                change-on-select
                size="small"
                v-model="repairSelect"
                :data="select_name"
              >
              </Cascader>

              <!-- <Select size="small" clearable filterable v-model="formData.AbnormalId">
                <Option v-for="(item, index) in select_name" :value="item.id" :label="item.name" :key="index">
                </Option>
              </Select> -->
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>备注：</label>
              <Input
                size="small"
                clearable
                v-model="formData.Remok"
              ></Input>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <!-- <Button type="primary" v-if="modal_title == '添加'" :loading="add_button" @click="modal_add">添加</Button> -->
        <Button
          type="primary"
          v-if="modal_title == '修改'"
          :loading="add_button"
          @click="modal_save"
        >保存</Button>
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
          title: "设备名称",
          key: "machineName",
          align: "center",
          width: "auto",
        },
        {
          title: "状态名称",
          key: "abnormalName",
          align: "center",
          width: "auto",
        },
        {
          title: "切片持续时间",
          key: "durationTime",
          align: "center",
          width: "auto",
        },

        {
          title: "切片开始时间",
          key: "startTime",
          align: "center",
          width: "auto",
        },

        {
          title: "切片结束时间",
          key: "endTime",
          align: "center",
          width: "auto",
        },

        {
          title: "备注信息",
          key: "remok",
          align: "center",
          width: "auto",
        },
        {
          title: "创建时间",
          key: "createdDate",
          align: "center",
        },
        {
          title: "异常原因",
          key: "path",
          align: "center",
          width: "auto",
        },
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      errorSelect: [],
      repairSelect: [],
      tablecheckRow: [], // 多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行
      formData: {
        AbnormalId: 0,
        Remok: '',
        id: 0,
      },
      seachInput: {

        AbnormalId: 0,
        Remoks: '',

      },
      DateRg: [],
      select_name: [],
      tableHeight: 0,
    };
  },

  mounted() {


    this.search();
    this.calculateTableHeight();
    this.alarm_status_list();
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


        console.log(this.tableHeight);

        // 确保表格有最小高度
        if (this.tableHeight < 100) {
          this.tableHeight = 100;
        }
      });
    },
    alarm_status_list() {

      // var data = [
      //   {
      //     name: "del",
      //     type: "Value",
      //     value: "0",
      //     orderBy: true,
      //     desc: true
      //   }
      // ]
      this.$axiosgher.get("iotMdc/v1/MachineAlInfoOption/GetMchineAlInfoTreeOptions").then((response) => {
        this.select_name = response.data;


      })
        .catch((error) => { })
        .finally(() => {
        });;
    },

    // 查询
    search() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: [],
        ...this.seachInput

      }

      if (this.errorSelect?.length > 0) {
        data.Conditions.push(this.$params("Key", "FuzzyValue", this.errorSelect.join('/')));
      }
      if (this.seachInput.Remoks && this.seachInput.Remoks != "") {
        data.Conditions.push(this.$params("Remok", "FuzzyValue", this.seachInput.Remoks));
      }




      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/MachineSliceRemarks/SearchPageList", data).then((response) => {
        this.tableData = response.data.currentPageData;
        this.total = response.data.totalCount;


      })
        .catch((error) => { })
        .finally(() => {

          this.tableloading = false;
        });;

    },
    exportExcel() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: [],
        ...this.seachInput
      }

      if (this.errorSelect?.length > 0) {
        data.Conditions.push(this.$params("Key", "FuzzyValue", this.errorSelect.join('/')));
      }
      if (this.seachInput.Remoks && this.seachInput.Remoks != "") {
        data.Conditions.push(this.$params("Remok", "FuzzyValue", this.seachInput.Remoks));
      }
      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/MachineSliceRemarks/SearchPageListV1", data).then((response) => {
        let resData = response.data;
        if (resData) {
          try {
            resData = resData;
          } catch (e) {
            resData = null;
          }
        }
        
        const excelUrl = resData?.data;
        if (excelUrl) {
          const link = document.createElement('a');
          link.href = excelUrl;
          // 提取文件名
          const fileName = excelUrl.split('/').pop().split('?')[0] || '导出数据.xlsx';
          link.download = fileName;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          this.$Message && this.$Message.error ? this.$Message.error('未获取到导出文件链接') : alert('未获取到导出文件链接');
        }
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
        name: '',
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
        .post("iotMdc/v1/AbnormalNameSystem/Add",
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
      // this.formData.AbnormalId = this.tableRow.abnormalId;
      this.repairSelect = this.tableRow.key.split('/')
      this.formData.Remok = this.tableRow.remok;
      this.formData.id = this.tableRow.id;
      this.formData.MachinePointId = this.tableRow.machinePointId;




    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      if (this.repairSelect == null || this.repairSelect == undefined || this.repairSelect.length == 0) {
        this.$Message.error("状态不能为空");
        return;
      }
      this.add_button = true;
      const lastNode = this.repairSelect[this.repairSelect.length - 1];
      var path = "";
      for (let i = 0; i < this.repairSelect.length; i++) {
        if (i === this.repairSelect.length - 1) {
          path += `${this.repairSelect[i].split('_')[1]}`;
        }
        else
          path += `${this.repairSelect[i].split('_')[1]}/`;
      }

      var requestData =
      {
        id: this.formData.id,
        Remok: this.formData.Remok,
        Key: this.repairSelect.join('/'),
        AlInfoOptionId: lastNode.split('_')[0],
        Path: path,
        MachinePointId: this.tableRow.machinePointId
      };
      var data = {
        ...requestData
      }


      this.$axiosgher
        .post("iotMdc/v1/MachineSliceRemarks/Update",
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

          var requestData = this.tableRow;
          requestData["logicalDelete"] = false;

          var params = {
            ...requestData
          }


          this.$axiosgher
            .get("iotMdc/v1/MachineSliceRemarks/Delete",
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

.page {
}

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