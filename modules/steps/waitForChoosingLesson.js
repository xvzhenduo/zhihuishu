import { sleep } from "../utils.js";

export async function waitForChoosingLesson(page, lastUrl) {
	console.log("等待前往需要开始的课程学习页面");
	while (true) {
		await sleep(500);
		if (
			page
				.url()
				.indexOf(".zhihuishu.com/learnPage/") != -1
		) {
			if (lastUrl) {
				if (lastUrl != page.url()) {
					break;
				}
			} else {
				break;
			}
		}
	}
	console.log("检测到课程页面");
}
