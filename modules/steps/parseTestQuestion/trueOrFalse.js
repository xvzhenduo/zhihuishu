import { sleep } from "../../utils.js";
import chalk from "chalk";

export async function parseTrueOrFalse(page) {
	console.log("正在解析判断题");
	var result = { type: "trueOrFalse" };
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
	//选项
	result.content = await page.evaluate(() => {
		var choices = document.querySelectorAll(
			"div.el-scrollbar > div.el-scrollbar__wrap > div > div > ul > li > div"
		);
		var result = [];
		for (var choice of choices) {
			result.push(choice.innerText);
		}
		result.sort();
		return JSON.stringify(result);
	});
	//选项(纯文本)
	result.contentPureText = await page.evaluate(() => {
		var choices = document.querySelectorAll(
			"div.el-scrollbar > div.el-scrollbar__wrap > div > div > ul > li > div"
		);
		var result = [];
		for (var choice of choices) {
			result.push(choice.innerText);
		}
		result.sort();
		return JSON.stringify(result);
	});
	console.log("判断题解析完成");
	console.log(`题干:${result.titlePureText}`);
	console.log(`选项:${result.contentPureText}`);
	return result;
}

export async function answerTrueOrFalse(page, answer) {
	await sleep(1000);
	console.log(`正在回答判断题`);
	//获取选项
	var content = JSON.parse(
		await page.evaluate(() => {
			var choices = document.querySelectorAll(
				"div.el-scrollbar > div.el-scrollbar__wrap > div > div > ul > li > div"
			);
			var result = [];
			for (var choice of choices) {
				result.push(choice.innerText);
			}
			result.sort();
			return JSON.stringify(result);
		})
	);
	if (content.indexOf(answer) != -1) {
		//有选项直接回答
		await page.evaluate((answer) => {
			var choices = document.querySelectorAll(
				"div.el-scrollbar > div.el-scrollbar__wrap > div > div > ul > li > div"
			);
			for (var choice of choices) {
				if (choice.innerText == answer) {
					choice.parentNode.click();
					return;
				}
			}
		}, answer);
	} else {
		//无匹配的选项
		console.log(chalk.red("判断题没有匹配的选项，将选择默认值"));
		console.log(`答案:${answer},选项:${content}`);
		await page.evaluate(() => {
			document
				.querySelector(
					"div.el-scrollbar > div.el-scrollbar__wrap > div > div > ul > li > div"
				)
				.parentNode.click();
		});
	}
	console.log("回答完成");
}

export async function getTrueOrFalseAnswer(page, selector) {
	console.log("获取判断题答案");
	var answer = await page.evaluate((selector) => {
		var questionNode = document.querySelector(selector);
		var answer = questionNode
			.querySelector(".answer-title")
			.innerText.replace("正确答案：", "").replace("参考答案：", "");
		return answer;
	}, selector);
	console.log(`答案:${answer}`);
	return answer;
}
