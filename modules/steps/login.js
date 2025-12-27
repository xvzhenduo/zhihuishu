import { waitAndClick, waitAndType, sleep } from "../utils.js";

export async function login(page, config) {
	console.log("正在登录");
	//前往智慧树
	await page.goto("https://www.zhihuishu.com/");
	//跳转到登录页
	await waitAndClick(page, "#notLogin > a");
	//登录
	await waitAndClick(page, "#qStudentID");
	await waitAndType(page, "#quickSearch", config.schoolName);
	await waitAndClick(page, "#quickSearch");
	await waitAndClick(page, "#schoolListCode > li:nth-child(2)");
	await waitAndType(page, "#clCode", config.username);
	await waitAndType(page, "#clPassword", config.password);
	await sleep(1000);
	await waitAndClick(
		page,
		"#f_sign_up > div.switch-wrap.switch-wrap-signin.active > span"
	);
	console.log("请完成验证码");
	await page.waitForNavigation();
	console.log("登陆完成");
}
