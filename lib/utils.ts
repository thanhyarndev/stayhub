import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const ones = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];

export function numberToVietnameseText(number: number): string {
    if (typeof number !== "number" || isNaN(number)) return "Không đồng";
    if (number === 0) return "Không đồng";
    if (number < 0) return "Âm " + numberToVietnameseText(Math.abs(number)).toLowerCase();

    let str = number.toString();
    while (str.length % 3 !== 0) str = "0" + str;

    const readGroup = (group: string) => {
        let n = parseInt(group, 10);
        if (n === 0) return "";
        let h = Math.floor(n / 100);
        let t = Math.floor((n % 100) / 10);
        let u = n % 10;
        
        let res = "";
        if (h !== 0) res += ones[h] + " trăm ";
        else if (group !== str.substr(-group.length) || number > 999) res += "không trăm ";

        if (t === 0 && u !== 0) res += "lẻ ";
        if (t === 1) res += "mười ";
        if (t > 1) res += ones[t] + " mươi ";

        if (u === 1 && t > 1) res += "mốt ";
        else if (u === 4 && t > 1) res += "tư ";
        else if (u === 5 && t > 0) res += "lăm ";
        else if (u !== 0 || (t===0 && h===0 && u===0) === false) {
           if (u !== 0) res += ones[u] + " ";
        }

        return res;
    };

    const levels = ["", "nghìn ", "triệu ", "tỷ ", "nghìn tỷ ", "triệu tỷ "];
    let result = "";
    
    let groupCount = str.length / 3;
    for (let i = 0; i < groupCount; i++) {
        let group = str.substr(i * 3, 3);
        let groupText = readGroup(group);
        
        if (i === 0 && groupText.startsWith("không trăm ")) {
            groupText = groupText.replace("không trăm lẻ ", "");
            groupText = groupText.replace("không trăm ", "");
        }
        
        if (groupText !== "") {
            result += groupText + levels[groupCount - 1 - i];
        }
    }

    result = result.replace(/  +/g, ' ').trim() + " đồng";
    return result.charAt(0).toUpperCase() + result.slice(1);
}
