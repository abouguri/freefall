//! The steps of a task, for the UI: what each command does (or, in a dry run,
//! would do), without coordinates. The UI puts them in words.

use freefall_client_core::lines::{self, Line};
use serde::{Deserialize, Serialize};

/// Longest text a step keeps (typed text can be a whole document).
const MAX_DETAIL: usize = 120;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Step {
    /// "click", "type", "open", ...: the UI has words for each ([`KINDS`]).
    pub kind: String,
    /// What is typed, pressed or opened.
    pub detail: Option<String>,
    pub ok: bool,
    /// Planned only: nothing was posted.
    pub dry_run: bool,
    pub error: Option<String>,
}

pub const KINDS: [&str; 12] = [
    "click", "double", "drag", "move", "scroll", "type", "press", "hold", "release", "control", "open", "other",
];

impl Step {
    pub fn new(line: &str, ok: bool, dry_run: bool, error: Option<String>) -> Step {
        let (kind, detail) = match lines::parse(line) {
            Ok(Line::Click { .. }) => ("click", None),
            Ok(Line::Double { .. }) => ("double", None),
            Ok(Line::Drag { .. }) => ("drag", None),
            Ok(Line::Move { .. }) => ("move", None),
            Ok(Line::Scroll { .. }) => ("scroll", None),
            Ok(Line::Type { text } | Line::TypeElement { text, .. }) => ("type", Some(text)),
            Ok(Line::Press { keys }) => ("press", Some(keys.join("+"))),
            Ok(Line::Hold { key }) => ("hold", Some(key)),
            Ok(Line::Release { key }) => ("release", Some(key)),
            Ok(Line::PressElement { .. } | Line::FocusElement { .. }) => ("control", None),
            Ok(Line::Open { target }) => ("open", Some(target)),
            Ok(Line::Wait { .. } | Line::NoInput { .. } | Line::Draw(_)) | Err(_) => ("other", Some(line.to_string())),
        };
        Step {
            kind: kind.into(),
            detail: detail.map(shorten),
            ok,
            dry_run,
            error,
        }
    }
}

fn shorten(s: String) -> String {
    if s.chars().count() <= MAX_DETAIL {
        return s;
    }
    s.chars().take(MAX_DETAIL).chain("...".chars()).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_step_names_what_a_command_does_without_coordinates() {
        for (line, kind, detail) in [
            ("click 712 116", "click", None),
            ("type \"hello\"", "type", Some("hello")),
            ("press ctrl+l", "press", Some("ctrl+l")),
            ("press #2", "control", None),
            ("open \"Calculator\"", "open", Some("Calculator")),
            ("no such line", "other", Some("no such line")),
        ] {
            let s = Step::new(line, true, true, None);
            assert_eq!((s.kind.as_str(), s.detail.as_deref()), (kind, detail), "{line}");
            assert!(KINDS.contains(&s.kind.as_str()) && s.dry_run);
        }
    }

    #[test]
    fn long_text_is_cut() {
        let s = Step::new(&format!("type \"{}\"", "é".repeat(500)), true, false, None);
        assert_eq!(s.detail.unwrap().chars().count(), MAX_DETAIL + 3);
    }
}
