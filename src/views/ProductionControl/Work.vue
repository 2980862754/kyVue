<template>
    <div class="page">
        <div class="header">
            <div class="Seach-Line">
                <div class="filter">
                    <label for="">订单号：</label>
                    <Input size="small" clearable v-model="seachInput.orderNumber"></Input>
                </div>
                <div class="filter">
                    <label for="">图号：</label>
                    <Input size="small" clearable v-model="seachInput.drawingNumber"></Input>
                </div>
                <div class="filter">
                    <label for="">名称：</label>
                    <Input size="small" clearable v-model="seachInput.name"></Input>
                </div>
                <div class="filterTime" style="width: 350px;">
                    <label for="">创建日期：</label>
                    <DatePicker size="small" id="日期" type="datetimerange" :value="DateRg" confirm transfer
                        placeholder="" format="yyyy-MM-dd" style="width: 200px;" @on-change="selectime"></DatePicker>
                </div>
            </div>

            <div class="Button-Line">
                <div class="filter-button">
                    <Button type="primary" icon="ios-search" @click="search()">查询</Button>
                    <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
                    <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
                    <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
                    <lmExcelUploader :name="'导入数据'" :is-uploading="isUploading" :progress="progress"
                        @upload-file="handleUploadFile" @file-error="handleFileError"></lmExcelUploader>

                    <Button type="primary" icon="ios-cloud-upload" @click="exportExcel">
                        导出数据
                    </Button>
                </div>
            </div>
        </div>

        <div class="body_base" ref="bodyBase">
            <Table size="small" :height="tableHeight" :loading="tableloading" @on-current-change="handleRowChange"
                @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
                class="tableClass">
                <template #action="{ row }">
                    <div @click="itemClick(row)" for="" style="cursor: pointer;">{{ row.moveRate }}</div>
                </template>
            </Table>
            <div class="page_paging" ref="pagePaging">
                <div class="pages">
                    <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
                        @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
                </div>
            </div>
        </div>


        <Modal v-model="modal" :title="modal_title" :loading="loading" :width="920">
            <div class="modal-body" style="height: 220px">
                <div class="modal-body-line">
                    <div class="modal-filter">
                        <label for=""><i>*</i>名称：</label>
                        <div class="modal-Inputs">
                            <Input size="small" clearable v-model="formData.name"></Input>
                        </div>
                    </div>
                    <div class="modal-filter">
                        <label for=""><i>*</i>订单号：</label>
                        <div class="modal-Inputs">
                            <Input size="small" clearable v-model="formData.orderNumber"></Input>
                        </div>
                    </div>
                </div>
                <div class="modal-body-line">
                    <div class="modal-filter">
                        <label for=""><i>*</i>图号：</label>
                        <div class="modal-Inputs">
                            <Input size="small" clearable v-model="formData.drawingNumber"></Input>
                        </div>
                    </div>
                    <div class="modal-filter">
                        <label for=""><i>*</i>设备：</label>
                        <div class="modal-Inputs">
                            <Input size="small" clearable v-model="formData.device"></Input>
                        </div>
                    </div>
                </div>
                <div class="modal-body-line">
                    <div class="modal-filter">
                        <label for=""><i>*</i>件号：</label>
                        <div class="modal-Inputs">
                            <Input size="small" clearable v-model="formData.partNumber"></Input>
                        </div>
                    </div>
                    <div class="modal-filter">
                        <label for=""><i>*</i>工序号：</label>
                        <div class="modal-Inputs">
                            <Input size="small" clearable v-model="formData.processNumber"></Input>
                        </div>
                    </div>
                </div>
                <div class="modal-body-line">
                    <div class="modal-filter">
                        <label for=""><i>*</i>工艺工时：</label>
                        <div class="modal-Inputs">
                            <Input size="small" type="number" clearable v-model="formData.processHours"></Input>
                        </div>
                    </div>
                    <div class="modal-filter">
                        <label for="">备注：</label>
                        <div class="modal-Inputs">
                            <Input size="small" clearable v-model="formData.remarks"></Input>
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

        <Modal v-model="modal2" :title="'设备信息'" :loading="loading" :width="920">
            <div class="modal-body" style="height: 500px;">
                <!-- 新增柱状图区域 -->
                <div class="chart-container" style="margin-bottom: 20px;">
                    <label style="width: 100%;font-size: 20px;margin-bottom: 10px;display: block;">设备状态时长统计</label>
                    <!-- ECharts容器 -->
                    <div id="equipmentBarChart" style="width: 100%;height: 250px;"></div>
                </div>

                <label style="width: 100%;font-size: 20px;">设备切片：</label>
                <GtChart ref="chats" :key="'charts'" :chartId="'charts'"
                    :timeSliceData="MachineData.stateTimeSliceInfo.timeSliceData" @bar-click="handleNodeClick"
                    :startTime="MachineData.stateTimeSliceInfo.startDate"
                    :endTime="MachineData.stateTimeSliceInfo.endDate">
                </GtChart>
            </div>
            <template #footer>
                <Button @click="this.modal2 = false">关闭</Button>
            </template>
        </Modal>
    </div>
</template>

<script>
import lmExcelUploader from '../../components/lmExcelUploader.vue';
import GtChart from '../../components/GtChartTwo.vue';
// 引入ECharts
import * as echarts from 'echarts';

export default {
    components: {
        lmExcelUploader,
        GtChart
    },
    data() {
        return {
            modal: false,
            modal2: false,
            modal_title: "",
            add_button: false,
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
                    title: "订单号",
                    key: "orderNumber",
                    align: "center",
                    width: 120,
                },
                {
                    title: "图号",
                    key: "drawingNumber",
                    align: "center",
                    width: 120,
                },
                {
                    title: "名称",
                    key: "name",
                    align: "center",
                    width: 150,
                },
                {
                    title: "件号",
                    key: "partNumber",
                    align: "center",
                    width: 100,
                },
                {
                    title: "工序号",
                    key: "processNumber",
                    align: "center",
                    width: 100,
                },
                {
                    title: "设备",
                    key: "device",
                    align: "center",
                    width: 120,
                },
                {
                    title: "工艺工时",
                    key: "processHours",
                    align: "center",
                    width: 100,
                },
                {
                    title: "开始时间",
                    key: "startTime",
                    align: "center",
                    width: 180,
                },
                {
                    title: "结束时间",
                    key: "endTime",
                    align: "center",
                    width: 180,
                },
                {
                    title: "变动工时",
                    key: "variableHours",
                    align: "center",
                    width: 100,
                },
                {
                    title: "稼动率",
                    slot: 'action',
                    align: "center",
                    width: 100,
                },
                {
                    title: "备注",
                    key: "remarks",
                    align: "center",
                    minWidth: 200,
                },
            ],
            page: 1,
            pagesize: 10,
            total: 0,
            tableData: [],
            tablecheckRow: [],
            tableheight: 450,
            tableRow: null,
            formData: {
                id: 0,
                serialNumber: "",
                orderNumber: "",
                drawingNumber: "",
                name: "",
                partNumber: "",
                processNumber: "",
                device: "",
                processHours: null,
                startTime: null,
                endTime: null,
                variableHours: null,
                moveRate: null,
                remarks: "",
                createdDate: null,
                updatedDate: null,
                createdBy: 0,
                updatedBy: 0,
                del: 0
            },
            seachInput: {
                orderNumber: "",
                drawingNumber: "",
                name: "",
            },
            DateRg: [],
            tableHeight: 0,
            isUploading: false,
            progress: 0,
            MachineData: {
                stateTimeSliceInfo: {},
                lineChartData: {},
                xAxis_data: [],
                series_data: []
            },
            barChart: null
        };
    },

    mounted() {
        this.calculateTableHeight();
        this.search();

    },

    methods: {
        itemClick(row) {
            var data = {
                StartTimeBegin: this.start_time === "" ? null : this.start_time,
                EndTimeBegin: this.end_time === "" ? null : this.end_time,
                MachineSn: row.device
            }

            this.$axiosgher.post("iotMdc/v1/MachineOrderSummary/GetMachineTimeSliceAndLineChartData", data)
                .then((response) => {
                    this.MachineData = response.data;
                    console.log(response.data);
                    this.modal2 = true;
                    // 延迟初始化图表（确保DOM已渲染）
                    setTimeout(() => {
                        this.initBarChart();
                    }, 100);
                })
                .catch((error) => {
                    console.error("获取设备数据失败:", error);
                })
                .finally(() => {
                    this.tableloading = false;
                });
        },

        // 初始化柱状图
        initBarChart() {
            // 获取图表容器
            const chartDom = document.getElementById('equipmentBarChart');
            if (!chartDom) return;

            // 销毁已存在的图表实例
            if (this.barChart) {
                this.barChart.dispose();
            }

            // 创建新的图表实例
            this.barChart = echarts.init(chartDom);

            // 图表配置项

            const option = {
                title: {
                    text: '设备各状态时长分布（单位：秒）',
                    left: 'center',
                    textStyle: {
                        fontSize: 14,
                        fontWeight: 'normal'
                    }
                },
                tooltip: {
                    trigger: 'axis',
                    axisPointer: {
                        type: 'shadow'
                    },
                    formatter: function (params) {
                        const name = params[0].name;
                        const value = params[0].value;
                        // 格式化显示：秒转小时（保留2位小数）
                        const hours = (value / 3600).toFixed(2);
                        return `${name}: ${value}秒 (${hours}小时)`;
                    }
                },
                grid: {
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true
                },
                xAxis: {
                    type: 'category',
                    data: this.MachineData.xAxis_data || [],
                    axisLabel: {
                        interval: 0,
                        rotate: 0, // 横向显示
                        textStyle: {
                            fontSize: 12
                        }
                    }
                },
                yAxis: {
                    type: 'value',
                    name: '时长（秒）',
                    nameTextStyle: {
                        fontSize: 12
                    },
                    axisLabel: {
                        formatter: '{value}',
                        fontSize: 12
                    },
                    splitLine: {
                        lineStyle: {
                            type: 'dashed'
                        }
                    }
                },
                series: [
                    {
                        name: '状态时长',
                        type: 'bar',
                        data: this.MachineData.series_data || [],
                        // 根据状态设置不同颜色
                        itemStyle: {
                            color: (params) => {
                                // 状态颜色映射表
                                const colorMap = {
                                    "运行": "#19BE6B",
                                    "待机": "#FF9900",
                                    "调试": "#5CADFF",
                                    "报警": "#D9001B",
                                    "离线": "#333333",
                                    "关机": "#333333"
                                };
                                // 获取当前柱子对应的x轴名称（状态名称）
                                const statusName = this.MachineData.xAxis_data[params.dataIndex];
                                // 返回对应的颜色，默认灰色
                                return colorMap[statusName] || "#999999";
                            },
                            borderRadius: 4,
                            borderWidth: 1,
                            borderColor: '#fff'
                        },
                        barWidth: '40%',
                        label: {
                            show: true,
                            position: 'top',
                            textStyle: {
                                fontSize: 12
                            },
                            formatter: function (params) {
                                return params.value + 's';
                            }
                        }
                    }
                ],
                noDataLoadingOption: {
                    text: '暂无数据',
                    textStyle: {
                        fontSize: 16,
                        color: '#999'
                    },
                    effect: 'bubble',
                    effectOption: {
                        effect: {
                            n: 0
                        }
                    }
                }
            };

            // 设置图表配置项
            this.barChart.setOption(option);

            // 监听窗口大小变化，自动调整图表大小
            window.addEventListener('resize', () => {
                if (this.barChart) {
                    this.barChart.resize();
                }
            });
        },

        // 处理文件上传
        handleUploadFile(file) {
            this.isUploading = true
            this.progress = 0

            const formData = new FormData()
            formData.append('file', file)

            this.$axiosgher.post('iotMdc/v1/MachineOrderSummary/ImportData', formData, {
                onUploadProgress: (e) => {
                    if (e.total > 0) {
                        this.progress = Math.round((e.loaded / e.total) * 100)
                    }
                }
            })
                .then(response => {
                    this.$Message.success("已成功导入" + response.data + "条数据！")
                    this.search();
                })
                .catch(error => {

                })
                .finally(() => {
                    this.isUploading = false
                    this.progress = 0
                })
        },
        // 处理文件错误
        handleFileError(message) {
            this.$Message.error(message)
        },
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

                this.tableHeight = bodyBaseHeight -
                    pagePagingTotalHeight -
                    bodyBasePaddingTop -
                    bodyBasePaddingBottom;

                if (this.tableHeight < 100) {
                    this.tableHeight = 100;
                }
            });
        },
        selectime(value) {
            this.start_time = value ? `${value[0]} 00:00:00` : '';
            this.end_time = value ? `${value[1]} 23:59:59` : '';
            this.DateRg = value ? [this.start_time, this.end_time] : [];
        },
        // 查询数据
        search() {
            const data = this.buildQueryData(false);
            this.tableloading = true;

            this.$axiosgher.post("iotMdc/v1/MachineOrderSummary/GetPageList", data)
                .then((response) => {
                    this.tableData = response.data.currentPageData || [];
                    this.total = response.data.totalCount || 0;
                })
                .catch((error) => {

                })
                .finally(() => {
                    this.tableloading = false;
                });
        },

        // 导出Excel
        exportExcel() {
            const data = this.buildQueryData(true);

            this.$axiosgher.post("iotMdc/v1/MachineOrderSummary/GetPageList", data, {
                responseType: 'blob'
            })
                .then((response) => {
                    const blob = new Blob([response.data], {
                        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    });
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = "设备订单汇总表.xlsx";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);
                })
                .catch((error) => {

                });
        },

        // 构建查询数据(共用方法)
        buildQueryData(isExcel) {
            return {
                pageIndex: this.page,
                pageSize: this.pagesize,
                ...this.seachInput,
                StartTimeBegin: this.start_time === "" ? null : this.start_time,
                EndTimeBegin: this.end_time === "" ? null : this.end_time,
                IsExcel: isExcel ? 1 : 0
            };
        },
        // 添加按钮点击事件
        Add() {
            this.modal = true;
            this.modal_title = "添加";
            this.formData = {
                name: '',
                orderNumber: '',
                drawingNumber: '',
                device: '',
                partNumber: '',
                processNumber: '',
                processHours: null,
                remarks: ''
            };
        },
        // 弹窗添加按钮点击事件
        modal_add() {
            var data = { ...this.formData };
            this.add_button = true;
            this.$axiosgher
                .post("iotMdc/v1/MachineOrderSummary/Add", data)
                .then((response) => {
                    this.$Message.success("添加成功");
                    this.modal = false;
                    this.search();
                })
                .catch((error) => {
                    console.error("添加失败:", error);
                    this.$Message.error("添加失败，请重试");
                })
                .finally(() => {
                    this.add_button = false;
                });
        },
        // 修改按钮点击事件
        Edite() {
            if (!this.tableRow) {
                this.$Message.error("请选择一行数据");
                return;
            }
            this.modal = true;
            this.modal_title = "修改";
            this.formData = { ...this.tableRow };
        },
        // 弹窗保存按钮点击事件
        modal_save() {
            if (!this.formData.id) {
                this.$Message.error("数据异常，请重新选择");
                return;
            }

            var data = { ...this.formData };
            this.add_button = true;
            this.$axiosgher
                .post("iotMdc/v1/MachineOrderSummary/Update", data)
                .then((response) => {
                    this.$Message.success("保存成功");
                    this.modal = false;
                    this.search();
                })
                .catch((error) => {
                    console.error("保存失败:", error);
                    this.$Message.error("保存失败，请重试");
                })
                .finally(() => {
                    this.add_button = false;
                });
        },
        // 删除按钮点击事件
        Delete() {
            if (!this.tableRow) {
                this.$Message.error("请选择一行数据");
                return;
            }
            this.$Modal.confirm({
                title: "提示",
                content: "<p>您确认要删除这条数据吗？</p>",
                loading: false,
                onOk: () => {
                    var params = { id: this.tableRow.id };
                    this.$axiosgher
                        .get("iotMdc/v1/MachineOrderSummary/Delete", { params })
                        .then((response) => {
                            if (response.data) {
                                this.$Message.success("删除成功！");
                                this.search();
                            } else {
                                this.$Message.error("删除失败！");
                            }
                        })
                        .catch((error) => {
                            console.error("删除失败:", error);
                            this.$Message.error("删除失败，请重试");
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
            this.search();
        },
    },

    // 组件销毁时清理图表实例
    beforeDestroy() {
        if (this.barChart) {
            this.barChart.dispose();
            this.barChart = null;
        }
        window.removeEventListener('resize', this.handleResize);
    }
};
</script>

<style lang="less" scoped>
.content {
    display: flex;
    justify-content: center;
    align-items: center;
}

.page {}

.title {
    background-color: #515a6e;
}

.modal-body {
    height: 400px;

    .modal-body-right {
        width: 100%;
        height: 100%;

        .modal-body-right-line {
            height: 50px;
            width: 100%;
            margin-bottom: 10px;
        }
    }

    .modal-filter {
        height: 50px;
        width: 380px;
        float: left;
        display: flex;
        align-items: center;
        margin-right: 10px;

        Input,
        DatePicker {
            line-height: 29px;
            width: 200px;
        }

        label {
            font-size: 12px;
            width: 100px;
            text-align: right;
            margin-right: 10px;
        }

        i {
            color: red;
        }
    }
}

.header {
    margin-bottom: 10px;
    padding: 10px;
    background-color: #FFFFFF;
    border-radius: 4px;
}

.Seach-Line {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 10px;
}

.filter {
    display: flex;
    align-items: center;
    margin-right: 15px;

    label {
        margin-right: 5px;
        white-space: nowrap;
    }

    Input {
        width: 180px;
    }
}

.Button-Line {
    display: flex;
    justify-content: flex-start;
}

.filter-button {
    display: flex;
    gap: 10px;
}

.tableClass {
    width: 100%;
}

.page_paging {
    margin-top: 10px;
    display: flex;
    justify-content: flex-end;
}
</style>