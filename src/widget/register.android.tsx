import { registerWidgetTaskHandler, type WidgetTaskHandlerProps } from 'react-native-android-widget';
import { StreakWidget } from './StreakWidget';
import { loadWidgetModel } from './load';

/** Telefon vidjetni qo'shganda, o'lchamini o'zgartirganda yoki har 30 daqiqada so'raganda — yangidan chizamiz. */
async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      props.renderWidget(<StreakWidget model={await loadWidgetModel()} />);
      break;
    default:
      break;
  }
}

registerWidgetTaskHandler(widgetTaskHandler);
