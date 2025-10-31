<template>
    <div class="timeFilter">
        <label for="">{{ name }}</label>
        <Select style="width: 100px;" :max-tag-count="1" size="small" clearable filterable v-model="timeSelectNode"
            @on-select="handleTimeSelectOnSelect" @on-change="handleTimeSelectOnChange">
            <Option v-for="option in time_select" :value="option.id" :key="option.id">
                {{ option.label
                }}
            </Option>
        </Select>
        <DatePicker :disabled="isDateDisable" size="small" id="日期" type="datetimerange" :model-value="DateRg" confirm
            transfer placeholder="" format="yyyy-MM-dd HH:mm:ss " style="margin-top:20px;margin-left:20px;width: 300px"
            @on-change="selectime" />
    </div>


</template>

<script>
export default {
    props: {
        name: { type: String, default: "时间范围：" }
        // DateRg: { type: Array, default: () => [] },
        // timeSelectNode: { type: Array },
    },
    data() {
        return {
            isDateDisable: false,
            DateRg: [],
            timeSelectNode: 0,
            time_select: [{
                id: 0,
                label: "快速选择"
            },
            {
                id: 1,
                label: "今天"
            },
            {
                id: 2,
                label: "昨天"
            },
            {
                id: 3,
                label: "本周"
            },
            {
                id: 4,
                label: "上周"
            },
            {
                id: 5,
                label: "本月"
            },
            {
                id: 6,
                label: "上月"
            },
            {
                id: 7,
                label: "近30天"
            }
            ],
        };
    },
    methods: {
        handleTimeSelectOnSelect(select) {
            const index = select.value;
            var isDisable = true;
            const now = new Date();
            this.DateRg = [];
            //console.log(index, this.DateRg);
            switch (index) {
                case 0:
                    isDisable = false;
                    break;
                case 1:
                    this.DateRg[0] = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    this.DateRg[1] = now;
                    break;
                case 2:
                    this.DateRg = this.getYesterdayRange(now);
                    break;
                case 3:
                    this.DateRg[0] = this.getStartOfWeek(now);
                    this.DateRg[1] = now;
                    break;
                case 4:
                    this.DateRg = this.getLastWeekRange(now);
                    break;
                case 5:
                    this.DateRg[0] = this.getStartOfMonth(now);
                    this.DateRg[1] = now;
                    break;
                case 6:
                    this.DateRg = this.getLastMonthRange(now);
                    break;
                case 7:
                    this.DateRg[0] = this.get30DaysAgo(now);
                    this.DateRg[1] = now;
                    break;
            }
            this.isDateDisable = isDisable;
        },
        //本周开始时间
        getStartOfWeek(now) {
            const day = now.getDay(); // 0 是周日，1 是周一
            const diff = now.getDate() - day + (day === 0 ? -6 : 1); // 调整到本周一
            const monday = new Date(now);
            monday.setDate(diff);
            monday.setHours(0, 0, 0, 0);
            return monday;
        },
        //获取上周开始时间和结束时间
        getLastWeekRange(now) {
            const day = now.getDay();
            const diff = now.getDate() - day + (day === 0 ? -6 : 1) - 7; // 上周一
            const start = new Date(now.getFullYear(), now.getMonth(), diff);
            start.setHours(0, 0, 0, 0);

            const end = new Date(start);
            end.setDate(start.getDate() + 6);
            end.setHours(23, 59, 59, 999);

            return [start, end];
        },
        //获取上月开始时间和结束时间
        getLastMonthRange(now) {
            const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const start = new Date(firstDayThisMonth.getFullYear(), firstDayThisMonth.getMonth() - 1, 1);
            start.setHours(0, 0, 0, 0);

            const end = new Date(firstDayThisMonth.getFullYear(), firstDayThisMonth.getMonth(), 0);
            end.setHours(23, 59, 59, 999);

            return [start, end];
        },
        //获取本月开始时间
        getStartOfMonth(now) {
            const start = new Date(now.getFullYear(), now.getMonth(), 1);
            start.setHours(0, 0, 0, 0);
            return start;
        },
        //获取当前时间往前推 30 天的时间
        get30DaysAgo(now) {
            const date = new Date(now);
            date.setDate(now.getDate() - 30);
            return date;
        },
        //获取昨天开始时间和结束时间
        getYesterdayRange(now) {

            // 昨天
            const yesterday = new Date(now);
            yesterday.setDate(now.getDate() - 1);

            // 开始时间：昨天 00:00:00
            const start = new Date(yesterday);
            start.setHours(0, 0, 0, 0);

            // 结束时间：昨天 23:59:59
            const end = new Date(yesterday);
            end.setHours(23, 59, 59, 999);

            return [start, end];
        },
        handleTimeSelectOnChange(option) {
            this.$emit('time-select-change', option);
        },
        selectime(option) {
            this.$emit('time-change', option);
        }
    },

    mounted() {
        const now = new Date();
        const date = now.setDate(now.getHours() - 1);
        this.DateRg = [date, now]
    }
};
</script>

<style scoped></style>