import chalk from "chalk";
import readline from "readline/promises";

const rl = readline.createInterface({
	input: process.stdin,
	output: process.stdout,
});

export async function sleep(ms) {
	await new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}
export async function waitAndClick(page, selector) {
	await page.waitForSelector(selector);
	while (true) {
		try {
			await page.click(selector);
			break;
		} catch (e) {
			console.log(chalk.yellow(`点击错误，正在重试:`), e)
			await sleep(500)
		}
	}
}
export async function waitAndType(page, selector, content) {
	await page.waitForSelector(selector);
	await page.type(selector, content);
}

export async function pressAnyKeyToContinue() {
	// await rl.question("按Enter继续...");
}

export function processHTML(text) {
	text = text.replaceAll(/ data-tag-offset="\d+" data-tag-self="\d+"/g, "");
	return text;
}

export async function beep() {
	for (var i = 0; i < 5; i++) {
		process.stdout.write("\x07");
		await sleep(2000);
	}
}
