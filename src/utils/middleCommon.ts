import axiosgher from "../axios/axiosgher";

export class MiddleCheckInfo<T extends MiddleType = MiddleType> {
  public Name: string;
  public Type: T;
  public Value: MiddleValue<T>;
  public OrderBy: boolean;
  public Desc: boolean;
}

export class PageInfo {
  public PageIndex: number = 1;
  public PageSize: number = 10;
  public Total: number = 0;
}

export class MiddlePageCheckInfo {
  public PageIndex: number = 1;
  public PageSize: number = 10;
  public Conditions: MiddleCheckInfo[];
}

export interface MiddleBaseInfo {
  id: number;
  createdDate: Date;
  updatedDate: Date;
  createdBy: number;
  updatedBy: number;
  del: Number;
}

export interface MiddleReturnInfo<T extends MiddleBaseInfo> {
  pageSize: number;
  pageIndex: number;
  pageCount: number;
  totalCount: number;
  currentPageData: T[];
}

export enum MiddleType {
  Value = "Value",
  FuzzyValue = "FuzzyValue",
  DateRange = "DateRange",
  NumberRange = "NumberRange",
}

type MiddleValue<T extends MiddleType> = T extends MiddleType.NumberRange
  ? [number, number]
  : T extends MiddleType.DateRange
  ? [Date, Date] | [string, string]
  : T extends MiddleType.Value
  ? string | Array<string>
  : string;

/**
 * 新增数据库数据
 */
export async function Add<T extends MiddleBaseInfo>(url: string, model: T) {
  try {
    const response = await axiosgher.post(url + "/Add", model);
    return response?.data;
  } catch (e) {
    //console.log(`Add data fail is ${e}`);
    throw e;
  }
}

export async function AddRange<T extends MiddleBaseInfo>(
  url: string,
  model: T[]
) {
  try {
    const response = await axiosgher.post(url + "/AddRange", model);
    return response?.data;
  } catch (e) {
    //console.log(`AddRange data fail is ${e}`);
    throw e;
  }
}

//更新数据库数据
export async function Update<T extends MiddleBaseInfo>(url: string, model: T) {
  try {
    const response = await axiosgher.post(url + "/Update", model);
    return response?.data;
  } catch (e) {
    //console.log(`Update data fail is ${e}`);
    throw e;
  }
}

export async function UpdateRange<T extends MiddleBaseInfo>(
  url: string,
  model: T[]
) {
  try {
    const response = await axiosgher.post(url + "/UpdateRange", model);
    return response?.data;
  } catch (e) {
    //console.log(`UpdateRange data fail is ${e}`);
    throw e;
  }
}

//获取当天的时间
export function GetCurrentDayStartAndEnd(): { start: string; end: string } {
  const now = new Date();

  // 获取当天的开始时间（00:00:00）
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setHours(0, 0, 0, 0); // 设置为当天的 00:00:00

  // 获取当天的结束时间（23:59:59.999）
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  end.setHours(0, 0, 0, -1); // 设置为当天的 23:59:59.999

  // 格式化日期并返回
  return { start: formatDate(start), end: formatDate(end) };
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // 月份从 0 开始，需要加 1
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

//删除数据库数据
export async function Delete(
  url: string,
  id: Number,
  logicalDelete: boolean = true
) {
  try {
    const response = await axiosgher.get(
      url + `/Delete?id=${id}&&logicalDelete=${logicalDelete}`
    );
    return response?.data;
  } catch (e) {
    //console.log(`Delete data fail is ${e}`);
    throw e;
  }
}

//查询数据库数据
export async function Select(url: string, model: MiddleCheckInfo[]) {
  try {
    const response = await axiosgher.post(url + "/GetList", model);
    return response?.data;
  } catch (e) {
    //console.log(`Select data fail is ${e}`);
    throw e;
  }
}

export async function SelectAll(url: string) {
  try {
    const response = await axiosgher.post(url + "/GetList", []);
    return response?.data;
  } catch (e) {
    //console.log(`Select data fail is ${e}`);
    throw e;
  }
}

export async function SelectByPage(url: string, model: MiddlePageCheckInfo) {
  try {
    const response = await axiosgher.post(url + "/GetPageList", model);
    return response?.data;
  } catch (e) {
    //console.log(`SelectByPage data fail is ${e}`);
    throw e;
  }
}

export async function SelectById(url: string, id: Number) {
  try {
    const response = await axiosgher.get(url + `/GetById?id=${id}`);
    return response?.data;
  } catch (e) {
    //console.log(`SelectById data fail is ${e}`);
    throw e;
  }
}

export async function GetTableColumnInfo(name: string) {
  try {
    const response = await axiosgher.get(
      `iotApp/SysApp/GetTableColumnInfo?name=${name}`
    );
    return response.data;
  } catch (e) {
    //console.log(`GetTableColumnInfo data fail is ${e}`);
    throw e;
  }
}
