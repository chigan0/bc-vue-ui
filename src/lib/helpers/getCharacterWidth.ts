/**
 * Измеряет ширину рендера строк (не отдельных символов, несмотря на имя) через
 * скрытый span с теми же font-family/font-size, что у oStyle. Один span на все
 * строки — не создаёт DOM-элемент на каждую.
 */
export function getCharacterWidth(
	oStyle: CSSStyleDeclaration,
	char: string | Array<string>
): { charLen: number | number[], maxW: number } {
	let maxW: number = -1;
	const oFontFamily = oStyle?.getPropertyValue("font-family").trim();
	const oFontSize = oStyle?.getPropertyValue("font-size").trim();
	const testSizeSpan = document.createElement('span');

	testSizeSpan.style.fontFamily = oFontFamily;
	testSizeSpan.style.fontSize = oFontSize;

	testSizeSpan.style.padding = "0px";
	testSizeSpan.style.margin = "0px";
	testSizeSpan.style.visibility = 'hidden';
	testSizeSpan.style.whiteSpace = 'nowrap';
	testSizeSpan.style.border = 'none';
	testSizeSpan.style.position = "absolute";

	document.body.appendChild(testSizeSpan);
	const result: Array<number> = (typeof char == "string" ? Array(char) : char).map((el) => {
		testSizeSpan.innerHTML = el.trim();
		const charW = testSizeSpan.getBoundingClientRect().width;
		maxW = Math.max(maxW, charW);
		return charW
	});

	document.body.removeChild(testSizeSpan);

	const resultLen: number = result.length;

	if (resultLen <= 0){
		return { charLen: -1, maxW: maxW };
	}

	return { charLen: resultLen == 1 ? result[0] : result, maxW: maxW }
}
