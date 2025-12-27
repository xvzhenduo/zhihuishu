import chalk from "chalk";
import { sleep } from "../../utils.js";

export async function parseMultipleChoice(page) {
	console.log("正在解析多选题");
	var result = { type: "multipleChoice" };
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
			"div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.checkbox-views > div > div > label > span.el-checkbox__label > pre"
		);
		var result = [];
		for (var choice of choices) {
			result.push(
				choice.innerHTML.replaceAll(
					/ data-tag-offset="\d+" data-tag-self="\d+"/g,
					""
				)
			);
		}
		result.sort();
		return JSON.stringify(result);
	});
	//选项(纯文本)
	result.contentPureText = await page.evaluate(() => {
		var choices = document.querySelectorAll(
			"div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.checkbox-views > div > div > label > span.el-checkbox__label > pre"
		);
		var result = [];
		for (var choice of choices) {
			result.push(choice.innerText);
		}
		result.sort();
		return JSON.stringify(result);
	});
	console.log("多选题解析完成");
	console.log(`题干:${result.titlePureText}`);
	console.log(`选项:${result.contentPureText}`);
	return result;
}

export async function answerMultipleChoice(page, answer) {
	await sleep(1000);
	console.log(`正在回答多选题`);
	//获取选项
	var content = JSON.parse(
		await page.evaluate(() => {
			var choices = document.querySelectorAll(
				"div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.checkbox-views > div > div > label > span.el-checkbox__label > pre"
			);
			var result = [];
			for (var choice of choices) {
				result.push(
					choice.innerHTML.replaceAll(
						/ data-tag-offset="\d+" data-tag-self="\d+"/g,
						""
					)
				);
			}
			result.sort();
			return JSON.stringify(result);
		})
	);
	console.log(`答案:${answer},选项:${content}`);
	var answerAvailable = true;
	for (var answerChoice of JSON.parse(answer)) {
		if (content.indexOf(answerChoice) == -1) {
			answerAvailable = false;
			break;
		}
	}
	if (answerAvailable) {
		//有选项直接回答
		await page.evaluate(async (answer) => {
			async function sleep(ms) {
				await new Promise((resolve) => {
					setTimeout(resolve, ms);
				});
			}
			var answerChoices = JSON.parse(answer);
			var choices = document.querySelectorAll(
				"div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.checkbox-views > div > div > label > span.el-checkbox__label > pre"
			);
			for (var choice of choices) {
				if (
					answerChoices.indexOf(
						choice.innerHTML.replaceAll(
							/ data-tag-offset="\d+" data-tag-self="\d+"/g,
							""
						)
					) != -1
				) {
					choice.parentNode.click();
					await sleep(500);
				}
			}
		}, answer);
	} else {
		//无匹配的选项
		console.log(chalk.red("多选题没有匹配的选项，将选择默认值"));
		await page.evaluate(() => {
			document
				.querySelector(
					"div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.checkbox-views > div > div > label > span.el-checkbox__label > pre"
				)
				.parentNode.click();
		});
	}
	console.log("回答完成");
}

export async function getMultipleChoiceAnswer(page, selector) {
	console.log("获取多选题答案");
	var answer = await page.evaluate((selector) => {
		var questionNode = document.querySelector(selector);
		var choices = questionNode
			.querySelector(".answer-title")
			.innerText.replace("参考答案：", "").replace("参考答案：", "")
			.split("、");
		var choiceIds = [];
		for (var element of questionNode.querySelectorAll(
			".el-checkbox > .el-checkbox__label > span:nth-child(1)"
		)) {
			choiceIds.push(element.innerText);
		}
		var choiceNums = [];
		for (var choiceId of choiceIds) {
			for (var choice of choices) {
				if (choiceId.indexOf(choice) != -1) {
					choiceNums.push(choiceIds.indexOf(choiceId) + 1);
				}
			}
		}
		var result = [];
		for (var choiceNum of choiceNums) {
			result.push(
				questionNode
					.querySelector(
						`.el-checkbox:nth-child(${choiceNum}) > .el-checkbox__label > .preStyle`
					)
					.innerHTML.replaceAll(
						/ data-tag-offset="\d+" data-tag-self="\d+"/g,
						""
					)
			);
		}
		return JSON.stringify(result);
	}, selector);
	console.log(`答案:${answer}`);
	return answer;
}
