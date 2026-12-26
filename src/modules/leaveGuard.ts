/**
 * «Ахоўнік» выхаду са старонкі: рэдактар рэгіструе праверку незахаваных змен,
 * а кнопкі навігацыі (закрыць акно, панэль задач, «Пуск») пытаюцца ў яго перад пераходам.
 */
type Guard = () => boolean;

let guard: Guard | null = null;

/** Рэгіструе праверку; вяртае функцыю, якая яе здымае */
export const setLeaveGuard = (fn: Guard) => {
    guard = fn;
    return () => {
        if (guard === fn) {
            guard = null;
        }
    };
};

/** true — можна сыходзіць */
export const confirmLeave = () => (guard ? guard() : true);

/** onClick для спасылак: спыняе пераход, калі карыстальнік адмовіўся */
export const guardLinkClick = (event: { preventDefault: () => void }) => {
    if (!confirmLeave()) {
        event.preventDefault();
    }
};
