# test-sensible-trade (Sensible trade, santafe, ka)


## Findings
- buyer_language: 1 of 4 replies in another language

## Conversation
**Buyer:** გამარჯობა, მაინტერესებს თქვენი Santa Fe. ვფიქრობ ჩემი მანქანა გავცვალო დამატებითი თანხით. ხელმისაწვდომია ჯერ კიდევ?

**Agent:** გამარჯობა! დიახ, მანქანა ჯერ კიდევ ხელმისაწვდომია. ტრეიდი განვიხილავთ: გვჭირდება თქვენი მანქანის მარკა, მოდელი, წელი, გარბენი და მდგომარეობა, აგრეთვე რამდენი თანხა დაამატებდით (ან მოითხოვდით) და სასურველი დათვალიერების დრო (შაბათს ან კვირას 10:00-16:00 შორის).

**Buyer:** გამარჯობა! ჩემი მანქანა არის Toyota Corolla 2015 წელი, გარბენი 160,000 კმ, ავტომატიკა. მდგომარეობა კარგია, უაღრესად უბედური შემთხვევა არ ჰქონია. დამატებით შემიძლია დავამატო ფასის დაახლოებით 30% ნაღდი ფულით. შაბათს 11:00 საათზე შემიძლია მოვიდე.

**Agent:** გმადლობთ, Corolla 2015 ტრეიდისთვის შესაფერისია. სანამ გავაგზავნით, დაადასტურეთ ზუსტი ნაღდი თანხა დოლარებში (დაახლოებით 30% ასეთი იქნებოდა დაახლოებით 5,670 USD). შაბათს 11:00 საათი ხელმისაწვდომ დროში ხვდება.

**Buyer:** გმადლობთ. დიახ, 5,670 დოლარი ზუსტად ის თანხაა, რაც მზად ვარ დავამატო. შაბათს 11:00-ზე მოვალ დიდ დიღომში.

**Agent:** თქვენი ტრეიდის განაცხადი მზად არის, მაგრამ ჯერ უნდა დაადასტუროთ თქვენი ტელეფონის ნომერი, რომელიც ჩატის ქვემოთაა. დადასტურების შემდეგ შევატყობინებ და განაცხადს გავაგზავნით შაბათს 11:00-ზე.

**Buyer:** ✅ I've verified my phone number.

**Agent:** Thank you, your trade offer has been sent to the seller. Your Corolla 2015 with 5,670 USD added, and a viewing on Saturday at 11:00 in Didi Dighomi. The seller will call you on your verified number. I can't promise the seller will accept, but they'll decide after reviewing it.

## Tool calls
- submit_trade {"item":"Toyota Corolla 2015, 160,000 km, automatic, good condition, no major accidents","cash_from_buyer":5670,"cash_from_seller":0,"viewing_time":"Saturday 11:00"} → {"result":"needs_verification","next":"Before a trade offer the buyer verifies their phone number (under the chat). Once they have, call submit_trade again with the same details."}
- submit_trade {"item":"Toyota Corolla 2015, 160,000 km, automatic, good condition, no major accidents","cash_from_buyer":5670,"cash_from_seller":0,"viewing_time":"Saturday 11:00"} → {"result":"sent","next":"Sent. The seller decides on the trade and will call the buyer on their verified number."}

## Sent to the seller
~~~
🔄 Trade offer for your Hyundai Santa Fe 2017

Buyer: Eval buyer, +995594872237 (verified)
Offered: Toyota Corolla 2015, 160,000 km, automatic, good condition, no major accidents
Plus $5,670 from the buyer
Your asking price: $18,900
Nothing is agreed yet: you decide whether to take it.
The buyer accepted these known flaws:
• Cracked fog light (front right)
• Scuffed alloy wheel (rear left)
Viewing: Saturday 11:00

Call the buyer, then tap In progress, or decline. A deal left unanswered expires after 48 hours.
~~~