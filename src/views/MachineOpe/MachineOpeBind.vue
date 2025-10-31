<template>
    <div class="page">
        <div class="header_base">
            <div class="Seach-Line">
                <div class="filter_base">
                    <label for="">设备名称：</label>
                    <Input size="small" v-model="seachInput.MachineName"></Input>
                </div>
                <!-- <div class="filter_base">
                    <label for="">用户名称</label>
                    <Input size="small"  v-model="seachInput.UserName"></Input>
                </div> -->
                <div class="filterTime_base">
                    <label for="">创建日期：</label>
                    <DatePicker style="width: 280px;" size="small" type="datetimerange" :value="DateRg" confirm transfer
                        format="yyyy-MM-dd HH:mm:ss" @on-change="selectime"></DatePicker>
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
        <div class="body_base" ref="bodyBase">
            <div style="width: 100%;overflow: auto;">
                <Table :height="tableHeight" size="small" :loading="tableloading" @on-current-change="handleRowChange"
                    @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
                    class="tableClass"></Table>
            </div>
            <div class="page_paging" ref="pagePaging">
                <div class="pages">
                    <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
                        @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
                </div>
            </div>
        </div>

        <!-- 编辑/添加弹窗 -->
        <Modal v-model="modal" :title="modal_title" :loading="loading" :width="600">
            <div class="modal-body" style="height: 200px;">
                <!-- 设备选择：带搜索的下拉单选 -->
                <div class="modal-body-line">
                    <div class="modal-filter">
                        <label for=""><i>*</i>选择设备：</label>
                        <div class="modal-Inputs">
                            <Select v-model="formData.MachineId" size="small" filterable placeholder="请选择设备"
                                style="width: 100%" @on-change="handleMachineChange">
                                <Option v-for="item in machineList" :key="item.id" :value="item.id">
                                    {{ item.name }}
                                </Option>
                            </Select>
                        </div>
                    </div>
                </div>

                <!-- 用户选择：带搜索的下拉多选 -->
                <div class="modal-body-line">
                    <div class="modal-filter">
                        <label for=""><i>*</i>选择用户：</label>
                        <div class="modal-Inputs">
                            <Select v-model="selectedUserIds" size="small" :max-tag-count="2" filterable multiple
                                placeholder="请选择用户" style="width: 100%" @on-change="handleUserChange">
                                <Option v-for="item in userList" :key="item.id" :value="item.id">
                                    {{ item.name }}
                                </Option>
                            </Select>
                        </div>
                    </div>
                </div>


            </div>
            <template #footer>
                <Button @click="modal = false">取消</Button>
                <Button type="primary" v-if="modal_title == '添加'" :loading="add_button" @click="modal_add">添加</Button>
                <Button type="primary" v-if="modal_title == '修改'" :loading="add_button" @click="modal_save">保存</Button>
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
            add_button: false,
            loading: false,
            tableloading: false,
            start_time: "",
            end_time: "",
            DateRg: [],

            // 表格配置
            tableColumns: [
                {
                    type: "index2",
                    title: "序号",
                    key: "xuhao",
                    align: "center",
                    render: (h, params) => {
                        return h("span", params.index + (this.page - 1) * this.pagesize + 1);
                    },
                    width: 80,
                },
                {
                    title: "设备名称",
                    key: "machineName",
                    align: "center",
                },
                {
                    title: "绑定的用户",
                    key: "userNameList",
                    align: "center",
                    ellipsis: true,
                },
                {
                    title: "创建人",
                    key: "createUserName",
                    align: "center",
                },
                {
                    title: "创建时间",
                    key: "createTime",
                    align: "center",
                    width: 180,
                },
            ],

            // 分页配置
            page: 1,
            pagesize: 10,
            total: 0,
            tableData: [],

            // 下拉选项数据
            machineList: [], // 设备列表
            userList: [],    // 用户列表
            selectedUserIds: [], // 用户多选下拉的选中ID数组（临时存储）

            // 表格选中数据
            tablecheckRow: [],
            tableRow: [],

            // 表单数据
            formData: {
                id: 0,
                MachineId: 0,
                BindUersId: "",

            },

            // 搜索条件
            seachInput: {

                MachineName: "",
                UserName: "",

            },

            // 表格高度
            tableHeight: 0,
        };
    },

    mounted() {
        this.calculateTableHeight();
        this.search(); // 初始化加载表格数据
        this.searchMachines(); // 初始化加载设备下拉数据
        this.searchUsers(); // 初始化加载用户下拉数据
    },

    methods: {
        // 计算表格高度（适配页面）
        calculateTableHeight() {
            this.$nextTick(() => {
                const bodyBase = this.$refs.bodyBase;
                const pagePaging = this.$refs.pagePaging;
                if (!bodyBase || !pagePaging) return;

                const bodyBaseHeight = bodyBase.offsetHeight;
                const bodyBaseStyle = window.getComputedStyle(bodyBase);
                const bodyBasePaddingTop = parseInt(bodyBaseStyle.paddingTop) || 0;
                const bodyBasePaddingBottom = parseInt(bodyBaseStyle.paddingBottom) || 0;

                const pagePagingHeight = pagePaging.offsetHeight;
                const pagePagingStyle = window.getComputedStyle(pagePaging);
                const pagePagingMarginTop = parseInt(pagePagingStyle.marginTop) || 0;
                const pagePagingMarginBottom = parseInt(pagePagingStyle.marginBottom) || 0;
                const pagePagingTotalHeight = pagePagingHeight + pagePagingMarginTop + pagePagingMarginBottom;

                this.tableHeight = bodyBaseHeight - pagePagingTotalHeight - bodyBasePaddingTop - bodyBasePaddingBottom;
                if (this.tableHeight < 100) this.tableHeight = 100;
            });
        },

        // 日期范围选择
        selectime(value) {
            this.start_time = value[0] ? new Date(value[0]).toISOString() : null;
            this.end_time = value[1] ? new Date(value[1]).toISOString() : null;
        },

        // 表格数据查询
        search() {
            this.tableloading = true;
            const data = {
                page: this.page,
                pageSize: this.pagesize,
                ...this.seachInput,
                start_time: this.start_time,
                end_time: this.end_time,
            };
            this.$axios.post("api/bindMachineUser/GetList", data)
                .then(response => {
                    if (response.data?.ret === 1) {
                        this.tableData = response.data.data.result;
                        this.total = response.data.data.total;
                    }
                })
                .catch(() => {

                })
                .finally(() => {
                    this.tableloading = false;
                });
        },

        // 加载设备下拉数据（调用后端GetMachineList接口）
        searchMachines() {
            this.$axios.get("api/bindMachineUser/GetMachineList")
                .then(response => {
                    // 兼容后端返回格式：直接返回数组 或 包裹在data中
                    if (response.data?.ret === 1) {
                        this.machineList = response.data.data || [];
                    } else if (Array.isArray(response.data)) {
                        this.machineList = response.data;
                    } else {
                        this.machineList = [];
                        this.$Message.error("设备列表加载失败");
                    }
                })
                .catch(() => {
                    this.$Message.error("设备列表加载失败，请重试");
                });
        },

        // 加载用户下拉数据（调用后端GetUserList接口）
        searchUsers() {
            this.$axios.get("api/bindMachineUser/GetUserList")
                .then(response => {
                    if (response.data?.ret === 1) {
                        this.userList = response.data.data || [];
                    } else if (Array.isArray(response.data)) {
                        this.userList = response.data;
                    } else {
                        this.userList = [];

                    }
                })
                .catch(() => {

                });
        },

        // 设备下拉选择变化：同步到formData
        handleMachineChange(value) {
            this.formData.MachineId = value || 0;
        },

        // 用户下拉选择变化：将选中的ID数组转为逗号分隔字符串，同步到formData
        handleUserChange(ids) {
            this.selectedUserIds = ids || [];
            this.formData.BindUersId = this.selectedUserIds.join(",") || "";
        },

        // 新增按钮：打开弹窗并重置表单
        Add() {
            this.modal = true;
            this.modal_title = "添加";
            // 重置表单
            this.formData = {
                id: 0,
                MachineId: 0,
                BindUersId: "",

            };
            this.selectedUserIds = []; // 重置用户选中状态
        },

        // 新增提交
        modal_add() {
            // 表单校验
            if (!this.formData.MachineId) {
                this.$Message.error("请选择设备");
                return;
            }
            if (!this.formData.BindUersId) {
                this.$Message.error("请选择至少一个用户");
                return;
            }

            this.add_button = true;
            this.$axios.post("api/bindMachineUser/Add", this.formData)
                .then(response => {
                    if (response.data?.ret === 1) {
                        this.$Message.success("添加成功！");
                        this.modal = false;
                        this.search(); // 重新加载表格
                    } else {

                    }
                })
                .catch(() => {

                })
                .finally(() => {
                    this.add_button = false;
                });
        },

        // 修改按钮：打开弹窗并回显数据
        Edite() {
            if (!this.tableRow?.id) {
                this.$Message.error("请选择一行数据进行修改");
                return;
            }

            this.modal = true;
            this.modal_title = "修改";
            // 回显表单数据
            this.formData = { ...this.tableRow };
            // 回显用户多选状态：将逗号分隔字符串转为数组
            this.selectedUserIds = this.formData.bindUersId
                ? this.formData.bindUersId.split(",").map(id => Number(id))
                : [];

            this.formData.MachineId = this.tableRow.machineId;
        },

        // 修改提交
        modal_save() {
            // 表单校验
            if (!this.formData.MachineId) {
                this.$Message.error("请选择设备");
                return;
            }
            if (!this.formData.BindUersId) {
                this.$Message.error("请选择至少一个用户");
                return;
            }
            if (!this.formData.id) {
                this.$Message.error("数据异常，请重新选择");
                return;
            }

            this.add_button = true;
            this.$axios.post("api/bindMachineUser/Edite", this.formData)
                .then(response => {
                    if (response.data?.ret === 1) {
                        this.$Message.success("修改成功！");
                        this.modal = false;
                        this.search(); // 重新加载表格
                    } else {
                        this.$Message.error(response.data?.msg || "修改失败，请重试");
                    }
                })
                .catch(() => {

                })
                .finally(() => {
                    this.add_button = false;
                });
        },

        // 删除按钮
        Delete() {
            if (!this.tableRow?.id) {
                this.$Message.error("请选择一行数据进行删除");
                return;
            }

            this.$Modal.confirm({
                title: "确认删除",
                content: "<p>此操作将永久删除该绑定关系，是否继续？</p>",
                loading: true,
                onOk: () => {
                    this.$axios.post("api/bindMachineUser/delete", { id: this.tableRow.id })
                        .then(response => {
                            if (response.data?.ret === 1) {
                                this.$Message.success("删除成功！");
                                this.search(); // 重新加载表格
                            } else {
                                this.$Message.error(response.data?.msg || "删除失败，请重试");
                            }
                        })
                        .catch(() => {

                        }).finally(() => {
                            this.$Modal.remove();
                        });
                },
            });
        },

        // 表格行选择（单选）
        handleRowChange(row) {
            this.tableRow = row || {};
        },

        // 表格行选择（多选）
        handleSelectRow(rows) {
            this.tablecheckRow = rows || [];
        },

        // 分页页码变化
        changePage(value) {
            this.page = value;
            this.search();
        },

        // 分页条数变化
        handlePageSize(value) {
            this.pagesize = value;
            this.page = 1; // 重置为第一页
            this.search();
        },
    },
};
</script>

<style lang="less" scoped>
.page {
    padding: 16px;
}





.filterTime_base {
    display: flex;
    align-items: center;
    gap: 8px;

    label {
        width: 80px;
        text-align: right;
    }
}



.page_paging {
    margin-top: 16px;
    text-align: right;
}

.modal-body {
    padding: 16px 0;

    .modal-body-line {
        display: flex;
        gap: 16px;
        margin-bottom: 16px;
    }

    .modal-filter {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;

        label {
            width: 100px;
            text-align: right;

            i {
                color: #ff4d4f;
            }
        }

        .modal-Inputs {
            flex: 1;
            display: flex;
            gap: 8px;
            align-items: center;
        }
    }
}

.tableClass {
    width: 100%;
}

.filter-button {
    display: flex;
    gap: 10px;
}

.pages {
    display: inline-block;
}
</style>