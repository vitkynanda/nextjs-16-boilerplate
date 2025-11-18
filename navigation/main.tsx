import {
  NAV_TYPE_COLLAPSE,
  NAV_TYPE_ITEM,
  NAV_TYPE_TITLE,
} from "@/constants/navigation";
import { SquareTerminal } from "lucide-react";

const ROOT_NAVIGATION_KEY = "/dashboard";
export const main = [
  {
    title: "Platform",
    transKey: "navigation.platform",
    type: NAV_TYPE_TITLE,
  },
  {
    title: "Playground",
    transKey: "navigation.playground.playground",
    type: NAV_TYPE_COLLAPSE,
    icon: SquareTerminal,
    url: `${ROOT_NAVIGATION_KEY}/playground`,
    childs: [
      {
        transKey: "navigation.playground.history",
        title: "History",
        type: NAV_TYPE_ITEM,
        url: `${ROOT_NAVIGATION_KEY}/playground/history`,
      },
      {
        transKey: "navigation.playground.starred.starred",
        title: "Starred",
        type: NAV_TYPE_COLLAPSE,
        url: `${ROOT_NAVIGATION_KEY}/playground/starred`,
        childs: [
          {
            transKey: "navigation.playground.starred.test",
            title: "Test",
            type: NAV_TYPE_ITEM,
            url: `${ROOT_NAVIGATION_KEY}/playground/starred/test`,
          },
        ],
      },
      {
        transKey: "navigation.playground.settings",
        title: "Settings",
        type: NAV_TYPE_ITEM,
        url: `${ROOT_NAVIGATION_KEY}/playground/settings`,
      },
    ],
  },
];
