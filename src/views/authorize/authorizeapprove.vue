<template>
  <div class="page" style="overflow: hidden;">
    <div class="header">
      <div class="Seach-Line">


        <!-- <div class="filter">
          <label for="">分类：</label>
          <Input size="small" clearable v-model="seachInput.classify"></Input>
        </div>
        <div class="filter">
          <label for="">键：</label>
          <Input size="small" clearable v-model="seachInput.key"></Input>
        </div>
        <div class="filter">
          <label for="">值：</label>
          <Input size="small" clearable v-model="seachInput.value"></Input>
        </div>

        <div class="filter">
          <label for="">值2：</label>
          <Input size="small" clearable v-model="seachInput.value2"></Input>
        </div> -->
        <div class="filter">
          <label for="">审批单号：</label>
          <Input size="small" clearable v-model="seachInput.approval_number"></Input>
        </div>
        <div class="filter">
          <label for="">审批人：</label>

          <Select size="small" v-model="seachInput.audit_userId" clearable filterable>
            <Option v-for="option in UserList" :value="option.value" :key="option.value">{{ option.label }}</Option>
          </Select>
        </div>

        <div class="filter">
          <label for="">审批状态：</label>
          <Select size="small" v-model="seachInput.audit_status" clearable filterable>
            <Option v-for="option in select_input" :value="option.id" :key="option.value">{{ option.name }}</Option>
          </Select>
        </div>

        <div class="filterTime">
          <label for="">创建日期：</label>
          <DatePicker size="small" id="日期" type="datetimerange" :value="DateRg" confirm transfer placeholder=""
            format="yyyy-MM-dd" @on-change="selectime"></DatePicker>
        </div>
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <!-- <Button type="success" icon="md-add-circle" @click="Add()">添加</Button> -->
          <!-- <Button type="warning" icon="md-create" @click="Edite()">修改</Button> -->
          <Button type="warning" icon="md-create" @click="batchApproval">批量审批</Button>
          <!-- <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button> -->

        </div>
      </div>
    </div>

    <div class="body_base" ref="bodyBase">
      <!-- :height="tableHeight" -->
      <Table size="small" ref="selection" :height="tableHeight" :loading="tableloading"
        @on-current-change="handleRowChange" @on-selection-change="handleSelectRow" :data="tableData"
        :columns="tableColumns" class="tableClass">
        <template #action="{ row }">
          <Button type="primary" size="small" style="margin-right: 5px" @click="details(row)">详情</Button>
          <Button type="error" size="small" @click="examineAndApprove_button(row)">审批</Button>
        </template>
      </Table>
      <div class="page_paging" ref="pagePaging">
        <div class="pages">
          <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
        </div>
      </div>
    </div>


    <Modal v-model="modal2" title="批量审批" :width="600">
      <div>
        <div style="margin-bottom: 20px;">
          <span>审批结果：</span>

        </div>
        <div style="margin-bottom: 20px;">
          <RadioGroup v-model="approvalResult">
            <Radio label="通过">通过</Radio>
            <Radio label="不通过">不通过</Radio>
          </RadioGroup>
        </div>
        <div>
          <span>备注：</span>
          <Input type="textarea" v-model="remark" style="width: 500px; height: 50px;"></Input>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modal2 = false">取消</Button>
        <Button type="primary" :loading="save_button" @click="examineAndApprove">确定</Button>
      </template>
    </Modal>


    <Modal style="overflow: auto;" v-model="modal3" title="审批详情" :loading="loading" :width="1400">
      <div class="modal-body ">
        <div class="header">

          <!--       
          <div class="header-line">
            <label for="">客户名称：</label>
            <label for="">程序审批：</label>
            <label for="">001</label>

          </div>
          <div class="header-line">
          </div> -->
          <!-- <div class="header-line">
            <label for="">物料编号：</label>
            <label for="">CNd11</label>

          </div>
          <div class="header-line">
            <label for="">货柜存数量：33</label>
          </div>
          <div class="header-line">
            <label for="">数量：</label>
            <label for="">113</label>
          </div>
          </div> -->
        </div>

        <div class="table">
          <Table row-key="id" size="small" :loading="tableloading2" @on-current-change="handleRowChange"
            :data="tableData2" :columns="tableColumns2" class="tableClass">
            <template #action="{ row }">
              <!-- <Button type="primary" size="small" style="margin-right: 5px" @click="details(row)">详情</Button> -->


              <label class="label_1" v-if="row.is_button_urge" for=""> 催批 </label>
              <label class="label_1" v-if="row.is_button_approve && row.audit_status === 0" for=""
                @click="examineAndApprove_lable(row)">审批








              </label>

              <label class="label_1" v-if="row.is_button_approve && row.audit_status === 0" for=""
                @click="modifyApproverPopupWindow(row)">修改审批人</label>




              <!-- <Button  type="error" v-if="row.is_button_approve" size="small" @click="examine(row)">审批</Button> -->
              <!-- <Button  type="error" v-if="row.is_button_approve" size="small" @click="examine(row)">修改审批人</Button> -->
            </template>
          </Table>
        </div>

      </div>

      <template #footer>
        <!-- <Button @click="this.modal3 = false">取消</Button> -->
        <Button @click="this.modal3 = false" type="primary">确定</Button>
      </template>
    </Modal>


    <Modal v-model="modal4" title="审批" :width="600">
      <div>
        <div style="margin-bottom: 20px;">
          <span>审批结果：</span>

        </div>
        <div style="margin-bottom: 20px;">
          <RadioGroup v-model="singleItem.approvalResult">
            <Radio label="通过">通过</Radio>
            <Radio label="不通过">不通过</Radio>
          </RadioGroup>
        </div>
        <div>
          <span>备注：</span>
          <Input type="textarea" v-model="singleItem.remark" style="width: 500px; height: 50px;"></Input>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modal4 = false">取消</Button>
        <Button type="primary" :loading="save_button2" @click="examineAndApprove_yes">确定</Button>
      </template>
    </Modal>


    <Modal v-model="modal5" title="审批" :width="600">
      <div>
        <div style="margin-bottom: 20px;">
          <span>审批结果：</span>

        </div>
        <div style="margin-bottom: 20px;">
          <RadioGroup v-model="singleItem2.approvalResult">
            <Radio label="通过">通过</Radio>
            <Radio label="不通过">不通过</Radio>
          </RadioGroup>
        </div>
        <div>
          <span>备注：</span>
          <Input type="textarea" v-model="singleItem2.remark" style="width: 500px; height: 50px;"></Input>
        </div>
      </div>
      <template #footer>
        <Button @click="this.modal5 = false">取消</Button>
        <Button type="primary" :loading="save_button3" @click="examineAndApprove_submit">确定</Button>
      </template>
    </Modal>



    <Modal v-model="modal6" title="修改审批人" :width="280">
      <div>

        <Select v-model="modifyApprover" filterable style="width:220px">
          <Option v-for="option in UserList" :value="option.value" :key="option.value">{{ option.label
          }}
          </Option>
        </Select>
      </div>
      <template #footer>
        <Button @click="this.modal6 = false">取消</Button>
        <Button type="primary" :loading="save_button4" @click="changeApprover">确定</Button>
      </template>
    </Modal>
  </div>
</template>

<script>

export default {
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: "img/shangchuan.png",
      modal: false,
      modal2: false, //批量审批
      modal3: false, //审批详情
      modal4: false, //审批详情
      modal5: false,
      modal6: false,//修改审批人弹窗

      modal_title: "",
      add_button: false, //按钮防抖
      save_button: false, //按钮防抖
      save_button2: false, //按钮防抖
      save_button3: false, //按钮防抖
      save_button4: false, //按钮防抖
      tableloading: false,
      tableloading2: false,
      start_time: '',
      end_time: '',
      tableColumns: [
        {
          type: 'selection',
          width: 60,
          align: 'left'
        },
        {
          title: "审批单号",
          key: "approval_number",
          align: "center",
          width: 180,
        },
        {
          title: "审批流程名称",
          key: "aut_name",
          align: "center",
          width: 180,
        },
        {
          title: "流程阶段",
          key: "node_name",
          // align: "left",
          width: 180,
        },
        {
          title: "当前审批人",
          key: "deal_with",
          // align: "left",
          width: 180,
        },
        {
          title: "审批状态",
          key: "audit_status_name",
          // align: "left",
          width: 180,
        },
        {
          title: "申请人",
          key: "createUserName",
          // align: "left",
          width: 180,
        },
        {
          title: "创建时间",
          key: "createTime",


          minWidth: 180,
        },
        {
          title: '审批操作',
          slot: 'action',
          width: 150,
          // fixed: 'right'
          // fixed: 'right'

          // align: 'left'
        }
      ],
      tableColumns2: [

        {
          title: "审批流程",
          key: "sequence",
          align: "center",
          width: 180,
          tree: true,
        },

        {
          title: "审批节点",
          key: "node_name",
          align: "center",
          width: 180,
        },
        {
          title: "审批人",
          key: "all_approvers",
          align: "center",
          tooltip: true,

          width: 180,
        },
        {
          title: "已审批人",
          key: "yes_approvers",
          align: "center",
          tooltip: true,
          width: 180,
        },
        {
          title: "审批时间",
          key: "approver_time",
          align: "center",
          tooltip: true,
          width: 180,
        },
        {
          title: "审批结果",
          key: "approvers_status_name",
          align: "center",
          width: 180,
        },
        {
          title: "备注",
          key: "audit_remark",
          align: "center",
          width: 180,
        },

        {
          title: "会签方式",
          key: "disabled_group",
          align: "center",
          width: 180,
        },

        {
          title: '操作',
          slot: 'action',
          width: 180,
          align: 'left',
          fixed: 'right'
        }
      ],
      select_input: [
        {
          id: 0,
          name: "审批中"
        },
        {
          id: 1,
          name: "通过"
        },
        {
          id: 2,
          name: "不用过"
        },
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tableData2: [],
      tablecheckRow: [], //多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行

      formData: {

        classify: "",
        key: "",
        value: "",
        value2: '',
        id: 0,
      },
      seachInput: {

        approval_number: "",
        audit_userId:0,
        key: "",
        value: "",
        value2: "",
        audit_status: null,

      },

      approvalResult: '通过',
      remark: '',//审批备注
      select_table: [],
      singleItem: {
        approvalResult: '通过',
        remark: '',
        id: 0,
      },
      approvalLine: null,

      singleItem2: {
        approvalResult: '通过',
        remark: '',

      },

      UserList: [],//用户数据

      details_row: null,
      details_row: null,

      modifyApprover: 0,
      mdf_row: null,
      tableHeight: 0,
    };
  },

  mounted() { },
  created() {
    this.search();
    this.GetUserList();
    this.calculateTableHeight();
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

    changeApprover() {

      if (this.mdf_row == null) {
        this.$Message.error("未知错误");
        return;
      }

      if (this.modifyApprover == 0) {
        this.$Message.error("请选择您要修改的审批人！");
        return;
      }


      var data = {
        id: this.mdf_row.id,
        userid: this.modifyApprover
      }

      this.save_button4 = true;

      this.$axios
        .get("api/audittemplate/ModifyApprover", {
          params: data
        })
        .then((response) => {
          if (response.data.ret == 1) {
            this.$Message.success("操作成功！");
            this.modal6 = false;
            this.details(this.details_row);
            this.search();
          }
        })
        .catch((error) => { })
        .finally(() => {

          this.save_button4 = false;

        });

    },


    GetUserList() {

      this.$axios
        .get("api/audittemplate/GerUserList", {})
        .then((response) => {
          if (response.data.ret == 1) {

            this.UserList = response.data.data;

          }
        })
        .catch((error) => { })
        .finally(() => {

        });
    },

    modifyApproverPopupWindow(row) {



      this.modal6 = true;

      this.modifyApprover = row.approver_person;
      this.mdf_row = row;

    },
    examineAndApprove_yes() {

      this.save_button2 = true;


      var data = {

        id: this.singleItem.id,
        remark: this.singleItem.remark,
        approve: this.singleItem.approvalResult == '通过' ? 1 : 2,


      };

      this.$axios
        .get("api/audittemplate/SingleApprove", { params: data })
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("操作成功！");


            this.modal4 = false;
            this.details(this.details_row);

          }
        })
        .catch((error) => { })
        .finally(() => {
          this.save_button2 = false;
        });
    },

    // examineAndApprove_lable(row) {
    // // examineAndApprove_lable(row) {

    //   if (row.audit_status != 0) {
    // //   if (row.audit_status != 0) {

    //     this.$Message.error("状态已审核，请勿重复操作！");
    //     return;
    //   }
    // //     this.$Message.error("状态已审核，请勿重复操作！");
    // //     return;
    // //   }

    //   this.singleItem.id = row.id;
    //   this.modal4 = true;
    //   this.singleItem.id = row.id;
    //   this.modal4 = true;


    // },

    examineAndApprove_lable() {


      this.modal5 = true;


    },

    examineAndApprove_button(row) {


      if (row.audit_status != 0) {

        this.$Message.error("该审批单已结束！");
        return;
      }


      this.modal5 = true;
      this.approvalLine = row;

    },


    examineAndApprove_submit() {

      this.save_button3 = true;
      var list = {
        TaskId: this.approvalLine.id,
        sequence: this.approvalLine.sequence
      }

      var node = new Array();

      node.push(list);

      var data = {
        node: node,
        approve: this.singleItem2.approvalResult == '通过' ? 1 : 2,
        remarks: this.singleItem2.remark
      };

      this.$axios
        .post("api/audittemplate/Approve", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("操作成功！");
            this.search();
            this.modal5 = false;
            this.modal3 = false;

            this.singleItem2 = {
              approvalResult: '通过',
              remark: '',

            }

          }
        })
        .catch((error) => { })
        .finally(() => {
          this.save_button3 = false;
        });
    },
    details(row) {
      console.log(row, "测试");
      console.log(row, "测试");

      this.approvalLine = row;


      var params = {

        id: row.id
      };

      this.details_row = row;

      this.tableloading2 = true;
      this.$axios
        .get("api/audittemplate/ApproveDetailes", {
          params: params
        })
        .then((response) => {
          if (response.data.ret === 1) {
            this.tableData2 = response.data.data;



            this.modal3 = true;
          }
        })
        .catch((error) => { })
        .finally(() => {

          this.tableloading2 = false;
        });
    },

    examine(row) {
      console.log(row);
    },
    batchApproval() {

      const selectedRows = this.$refs.selection.getSelection();

      console.log(selectedRows);

      if (selectedRows.length <= 0) {
        this.$Message.error("请勾选最少一条数据！");
        return;
      }
      this.modal2 = true;
      this.select_table = selectedRows;
    },
    examineAndApprove() {

      this.save_button = true;
      const node = this.select_table.map(p => ({
        TaskId: p.id,
        sequence: p.sequence
      }));


      var data = {
        node: node,
        approve: this.approvalResult == '通过' ? 1 : 2,
        remarks: this.remark
      };

      this.$axios
        .post("api/audittemplate/Approve", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("操作成功！");
            this.search();
            this.modal2 = false;
            this.select_table = [];
            this.remark = '';
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.save_button = false;
        });
    },
    getSelectedRows() {
      const selectedRows = this.$refs.selection.getSelection();

    },
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
    },
    //查询
    search() {
      this.tableloading = true;
      var data = {
        page: this.page,
        pagesize: this.pagesize,
        ...this.seachInput,
        start_time: this.start_time != '' ? this.start_time + " 00:00:00" : null,
        end_time: this.end_time != '' ? this.end_time + " 23:59:59" : null,
      };
      this.$axios
        .post("api/audittemplate/GetAuthorizeList",
          data,
        )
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

    //添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      this.formData = {

        classify: "",
        key: "",
        value: "",
        value2: '',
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
        .post("api/dictionary/Add", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search();
            this.formData = {

              classify: "",
              key: "",
              value: "",
              value2: '',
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
    //修改按钮点击事件
    Edite() {
      // alert(JSON.stringify(this.tableRow));
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改";
      this.formData.classify = this.tableRow.classify;
      this.formData.id = this.tableRow.id;
      this.formData.key = this.tableRow.key;
      this.formData.value = this.tableRow.value;
      this.formData.value2 = this.tableRow.value2;

    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;

      var data = {
        ...this.formData,

      };

      this.$axios
        .post("api/dictionary/Edite", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.tableRow = [];

            this.formData = {

              classify: "",
              key: "",
              value: "",
              value2: '',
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
            .post("api/dictionary/delete", data)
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

  },
};
</script>

<style lang="less" scoped>
.ivu-table td.demo-table-info-column {
  background-color: #2db7f5;
  color: #fff;

}

.label_1 {
  color: #409EFF;
  font-weight: 700;
}

.label_1:hover {

  cursor: pointer;
}

// 隐藏表格hover样式
// .table {
//   .ivu-table-wrapper /deep/ .ivu-table-row-hover td {
//     background-color: transparent !important;
//     // background-color: red;
//     // color: red;
//   }

// }


// .ivu-table-row-hover td {
//   background-color: transparent !important;
//   color: red;
// }

//ivu-table-row-hover

.header-line {
  width: 100%;
  display: block;
  margin-bottom: 10px;

  .font {
    display: inline;
    margin-right: 40px;
    font-weight: 700;
  }

  font-weight: 700;

}

.content {
  display: flex;
  justify-content: center;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
}

.page {


  overflow: auto;
}

.title {
  background-color: #515a6e;
}

.modal-body {
  // height: 200px;
  height: auto;
  max-height: 500px;
  overflow: auto;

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

.ivu-table .hover-row:hover td {
  background-color: red;
}

.table :deep(.ivu-table-row-hover) {
  // transition: none !important;
  // background-color: blue;
  // color: red;
}
</style>