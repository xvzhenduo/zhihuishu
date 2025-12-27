import { sleep, waitAndClick, waitAndType } from "../../utils.js";

export async function parseFillInTheBlank(page) {
	console.log("正在解析填空题");
	var result = { type: "fillInTheBlank" };
	//题干
	result.title = await page.evaluate(() => {
		return document
			.querySelector(
				"div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.questionName > div.centent-pre > pre"
			)
			.innerHTML.replaceAll(
				/ data-tag-offset="\d+" data-tag-self="\d+"/g,
				""
			);
	});
	//题干(纯文本)
	result.titlePureText = await page.evaluate(() => {
		return document.querySelector(
			"div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.questionName > div.centent-pre > pre"
		).innerText;
	});
	console.log("填空题解析完成");
	console.log(`题干:${result.titlePureText}`);
	return result;
}

export async function answerFillInTheBlank(page, answer) {
	await sleep(1000);
	console.log(`正在回答填空题`);
	console.log(`答案:${answer}`);
	await waitAndClick(
		page,
		"div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.input-ques > ul > li > div > input"
	);
	await waitAndType(
		page,
		"div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.input-ques > ul > li > div > input",
		answer
	);
	await page.keyboard.press("ControlLeft");
	await sleep(1000);
	console.log("回答完成");
}

export async function getFillInTheBlankAnswer(page, selector) {
	console.log("获取填空题答案");
	var answer = await page.evaluate((selector) => {
		var questionNode = document.querySelector(selector);
		return questionNode.querySelector(".answer-title > span").innerHTML;
	}, selector);
	console.log(`答案:${answer}`);
	return answer;
}
